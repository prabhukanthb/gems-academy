import { createHash } from "node:crypto";
import { sql } from "@/lib/db";

const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;
const MIN_DELAY_MS = 800;

type ThrottleRow = {
  throttle_key: string;
  fail_count: number;
  locked_until: string | Date | null;
};

/** Per-account lockout key — never include client-supplied IP headers. */
function keyForPhone(phone: string): string {
  return createHash("sha256").update(`phone|${phone}`).digest("hex");
}

export async function assertNotLocked(phone: string): Promise<Response | null> {
  const throttleKey = keyForPhone(phone);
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

export async function recordAuthFailure(phone: string): Promise<void> {
  const throttleKey = keyForPhone(phone);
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

export async function clearAuthFailures(phone: string): Promise<void> {
  const throttleKey = keyForPhone(phone);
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

/** Registration gate from env only — never hardcode a fallback value. */
export function getRegisterInviteCode(): string | null {
  const fromEnv = process.env.BASELINE_INVITE_CODE?.trim() ?? "";
  return fromEnv || null;
}
