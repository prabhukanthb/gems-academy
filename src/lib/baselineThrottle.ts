import { createHash } from "node:crypto";
import { sql } from "@/lib/db";

const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;
const MIN_DELAY_MS = 400;

type ThrottleRow = {
  throttle_key: string;
  fail_count: number;
  locked_until: string | Date | null;
};

function keyFor(phone: string, ip: string): string {
  return createHash("sha256").update(`${phone}|${ip}`).digest("hex");
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function assertNotLocked(
  phone: string,
  ip: string,
): Promise<Response | null> {
  const throttleKey = keyFor(phone, ip);
  const rows = await sql<ThrottleRow>(
    "select throttle_key, fail_count, locked_until from baseline_auth_throttle where throttle_key = $1",
    [throttleKey],
  );
  const row = rows[0];
  if (!row?.locked_until) return null;
  const until =
    typeof row.locked_until === "string"
      ? new Date(row.locked_until)
      : row.locked_until;
  if (until.getTime() > Date.now()) {
    return Response.json(
      {
        error:
          "Too many attempts. Try again after 15 minutes. / చాలా ప్రయత్నాలు. 15 నిమిషాల తర్వాత మళ్లీ ప్రయత్నించండి.",
      },
      { status: 429 },
    );
  }
  return null;
}

export async function recordAuthFailure(
  phone: string,
  ip: string,
): Promise<void> {
  const throttleKey = keyFor(phone, ip);
  const rows = await sql<ThrottleRow>(
    "select throttle_key, fail_count, locked_until from baseline_auth_throttle where throttle_key = $1",
    [throttleKey],
  );
  const prev = rows[0]?.fail_count ?? 0;
  const next = prev + 1;
  const locked =
    next >= MAX_FAILURES
      ? new Date(Date.now() + LOCK_MINUTES * 60 * 1000).toISOString()
      : null;
  await sql(
    `insert into baseline_auth_throttle (throttle_key, fail_count, locked_until, updated_at)
     values ($1, $2, $3, now())
     on conflict (throttle_key) do update set
       fail_count = $2,
       locked_until = $3,
       updated_at = now()`,
    [throttleKey, next, locked],
  );
}

export async function clearAuthFailures(
  phone: string,
  ip: string,
): Promise<void> {
  const throttleKey = keyFor(phone, ip);
  await sql("delete from baseline_auth_throttle where throttle_key = $1", [
    throttleKey,
  ]);
}

export async function withAuthDelay<T>(work: () => Promise<T>): Promise<T> {
  const started = Date.now();
  try {
    return await work();
  } finally {
    const elapsed = Date.now() - started;
    if (elapsed < MIN_DELAY_MS) {
      await new Promise((resolve) =>
        setTimeout(resolve, MIN_DELAY_MS - elapsed),
      );
    }
  }
}

export function getRegisterInviteCode(): string | null {
  const fromEnv = process.env.BASELINE_INVITE_CODE?.trim() ?? "";
  if (fromEnv) return fromEnv;
  // Local / unpublished fallback only — production publish should bind the secret.
  if (!process.env.DATABASE_URL?.trim() && process.env.NODE_ENV !== "production") {
    return "GEMS-HOME";
  }
  return null;
}
