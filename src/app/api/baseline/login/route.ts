import {
  assertSameOriginWrite,
  loginWithPin,
  normalizePhone,
  readLimitedJson,
  registerWithPin,
} from "@/lib/baselineApi";
import { normalizePin } from "@/lib/baselinePin";
import {
  createSession,
  sessionCookieHeader,
} from "@/lib/baselineSession";
import {
  assertNotLocked,
  clearAuthFailures,
  getRegisterInviteCode,
  recordAuthFailure,
  withAuthDelay,
} from "@/lib/baselineThrottle";
import { timingSafeEqual } from "node:crypto";

type Body = {
  phone?: string;
  pin?: string;
  mode?: "login" | "register";
  inviteCode?: string;
};

function inviteMatches(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  const parsed = await readLimitedJson(request, 4_096);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value as Body;

  const phone = normalizePhone(String(body.phone ?? ""));
  const pin = normalizePin(String(body.pin ?? ""));
  const mode = body.mode === "register" ? "register" : "login";

  if (!phone) {
    return Response.json(
      { error: "Enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }
  if (!pin) {
    return Response.json(
      { error: "Enter a 6-digit PIN." },
      { status: 400 },
    );
  }

  const locked = await assertNotLocked(phone);
  if (locked) return locked;

  if (mode === "register") {
    const expectedInvite = getRegisterInviteCode();
    if (!expectedInvite) {
      return Response.json(
        {
          error:
            "New learner signup is not open yet. Ask GEMS to register your number.",
        },
        { status: 503 },
      );
    }
    const provided = String(body.inviteCode ?? "").trim();
    if (!provided || !inviteMatches(provided, expectedInvite)) {
      await recordAuthFailure(phone);
      return Response.json(
        {
          error:
            "Invalid academy code. Ask GEMS for the code before registering.",
        },
        { status: 401 },
      );
    }
  }

  try {
    const profile = await withAuthDelay(async () => {
      if (mode === "register") {
        return registerWithPin(phone, pin);
      }
      return loginWithPin(phone, pin);
    });

    await clearAuthFailures(phone);
    const token = await createSession(phone);
    return new Response(JSON.stringify({ profile }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": sessionCookieHeader(token),
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    await recordAuthFailure(phone);
    const message =
      error instanceof Error ? error.message : "Login failed. Try again.";
    const status =
      message.includes("Invalid") || message.includes("already registered")
        ? 401
        : 500;
    if (status === 500) console.error("baseline login failed", error);
    return Response.json({ error: message }, { status });
  }
}
