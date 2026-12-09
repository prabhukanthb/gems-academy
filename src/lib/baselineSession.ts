import { createHash, randomBytes } from "node:crypto";
import { sql } from "@/lib/db";

export const SESSION_COOKIE = "gems_baseline_session";
const SESSION_DAYS = 30;

type SessionRow = {
  token: string;
  phone: string;
  expires_at: string | Date;
};

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function newSessionToken(): string {
  return randomBytes(32).toString("hex");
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

export async function createSession(phone: string): Promise<string> {
  const token = newSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(
    Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
  await sql(
    `insert into baseline_sessions (token, phone, expires_at)
     values ($1, $2, $3)`,
    [tokenHash, phone, expiresAt],
  );
  return token;
}

export async function getSessionPhone(
  request: Request,
): Promise<string | null> {
  const token = readSessionToken(request);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const rows = await sql<SessionRow>(
    `select token, phone, expires_at
     from baseline_sessions
     where token = $1 and expires_at > now()`,
    [tokenHash],
  );
  return rows[0]?.phone ?? null;
}

export async function destroySession(request: Request): Promise<void> {
  const token = readSessionToken(request);
  if (!token) return;
  await sql("delete from baseline_sessions where token = $1", [
    hashToken(token),
  ]);
}

export function unauthorized(message = "Please log in with your mobile number."): Response {
  return Response.json({ error: message }, { status: 401 });
}
