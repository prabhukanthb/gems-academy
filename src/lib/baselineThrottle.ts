import { createHash, timingSafeEqual } from "node:crypto";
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

function lockedResponse(): Response {
  return Response.json(
    {
      error:
        "Too many attempts. Try again after 15 minutes. / చాలా ప్రయత్నాలు. 15 నిమిషాల తర్వాత మళ్లీ ప్రయత్నించండి.",
    },
    { status: 429 },
  );
}

function isStillLocked(lockedUntil: string | Date | null | undefined): boolean {
  if (!lockedUntil) return false;
  const until =
    typeof lockedUntil === "string" ? new Date(lockedUntil) : lockedUntil;
  return until.getTime() > Date.now();
}

/**
 * Atomically count this attempt before PIN work so parallel requests cannot
 * bypass the lock. Successful logins must call clearAuthFailures afterward.
 */
export async function beginAuthAttempt(
  phone: string,
): Promise<Response | null> {
  const throttleKey = keyForPhone(phone);
  const rows = await sql<ThrottleRow>(
    `insert into baseline_auth_throttle (throttle_key, fail_count, locked_until, updated_at)
     values ($1, 1, null, now())
     on conflict (throttle_key) do update set
       fail_count = case
         when baseline_auth_throttle.locked_until is not null
           and baseline_auth_throttle.locked_until > now()
         then baseline_auth_throttle.fail_count
         when baseline_auth_throttle.locked_until is not null
           and baseline_auth_throttle.locked_until <= now()
         then 1
         else baseline_auth_throttle.fail_count + 1
       end,
       locked_until = case
         when baseline_auth_throttle.locked_until is not null
           and baseline_auth_throttle.locked_until > now()
         then baseline_auth_throttle.locked_until
         when baseline_auth_throttle.locked_until is not null
           and baseline_auth_throttle.locked_until <= now()
         then null
         when baseline_auth_throttle.fail_count + 1 >= $2
         then now() + ($3::text || ' minutes')::interval
         else null
       end,
       updated_at = now()
     returning throttle_key, fail_count, locked_until`,
    [throttleKey, MAX_FAILURES, String(LOCK_MINUTES)],
  );
  const row = rows[0];
  if (row && isStillLocked(row.locked_until)) return lockedResponse();
  return null;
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

export function inviteMatches(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
