import { createHash, randomBytes } from "node:crypto";
import { sql } from "@/lib/db";

export const SESSION_COOKIE = "gems_baseline_session";
const SESSION_DAYS = 2;

type SessionRow = {
  token: string;
  phone: string | null;
  attempt_id: string | null;
  expires_at: string | Date;
};

export type AttemptRow = {
  id: string;
  name: string;
  class_name: string;
  school: string;
  phone: string;
  parent_name: string;
};

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function newSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export function newAttemptId(): string {
  return randomBytes(24).toString("hex");
}

export function sessionCookieHeader(token: string): string {
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const secure =
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.DATABASE_URL?.trim());
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookieHeader(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function readSessionToken(request: Request): string | null {
  const header = request.headers.get("cookie") ?? "";
  const parts = header.split(";").map((part) => part.trim());
  for (const part of parts) {
    if (part.startsWith(`${SESSION_COOKIE}=`)) {
      const value = part.slice(SESSION_COOKIE.length + 1).trim();
      return value || null;
    }
  }
  return null;
}

export async function createAttemptSession(attemptId: string): Promise<string> {
  const token = newSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(
    Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
  await sql(
    `insert into baseline_sessions (token, phone, attempt_id, expires_at)
     values ($1, $2, $3, $4)`,
    [tokenHash, `attempt:${attemptId}`, attemptId, expiresAt],
  );
  return token;
}

export async function getSessionAttempt(
  request: Request,
): Promise<AttemptRow | null> {
  const token = readSessionToken(request);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const sessions = await sql<SessionRow>(
    `select token, phone, attempt_id, expires_at
     from baseline_sessions
     where token = $1 and expires_at > now()`,
    [tokenHash],
  );
  const attemptId = sessions[0]?.attempt_id;
  if (!attemptId) return null;
  const rows = await sql<AttemptRow>(
    `select id, name, class_name, school, phone, parent_name
     from baseline_attempts where id = $1`,
    [attemptId],
  );
  return rows[0] ?? null;
}

export async function destroySession(request: Request): Promise<void> {
  const token = readSessionToken(request);
  if (!token) return;
  await sql("delete from baseline_sessions where token = $1", [
    hashToken(token),
  ]);
}

export function unauthorized(
  message = "Start again with your student details.",
): Response {
  return Response.json({ error: message }, { status: 401 });
}
