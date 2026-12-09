import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/** 6-digit PIN keeps the space smaller to memorize but rate limits block guessing. */
const PIN_RE = /^\d{6}$/;

export function normalizePin(input: string): string | null {
  const pin = String(input ?? "").trim();
  if (!PIN_RE.test(pin)) return null;
  return pin;
}

export function hashPin(pin: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pin, salt, 32).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPin(pin: string, stored: string | null | undefined): boolean {
  if (!stored || !stored.startsWith("scrypt$")) return false;
  const parts = stored.split("$");
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const actual = scryptSync(pin, salt, 32);
  const expected = Buffer.from(expectedHex, "hex");
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(actual, expected);
}
