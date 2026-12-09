import {
  assertSameOriginWrite,
  loginWithPin,
  normalizePhone,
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
  clientIp,
  getRegisterInviteCode,
  recordAuthFailure,
  withAuthDelay,
} from "@/lib/baselineThrottle";

type Body = {
  phone?: string;
  pin?: string;
  mode?: "login" | "register";
  inviteCode?: string;
};

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const phone = normalizePhone(String(body.phone ?? ""));
  const pin = normalizePin(String(body.pin ?? ""));
  const mode = body.mode === "register" ? "register" : "login";
  const ip = clientIp(request);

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

  const locked = await assertNotLocked(phone, ip);
  if (locked) return locked;

  if (mode === "register") {
    const expectedInvite = getRegisterInviteCode();
    if (!expectedInvite) {
      return Response.json(
        {
          error:
            "Registration is not configured. Ask GEMS for the invite code setup.",
        },
        { status: 503 },
      );
    }
    const provided = String(body.inviteCode ?? "").trim();
    if (!provided || provided !== expectedInvite) {
      await recordAuthFailure(phone, ip);
      return Response.json(
        {
          error:
            "Invalid academy invite code. Ask GEMS for the code before registering.",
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

    await clearAuthFailures(phone, ip);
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
    await recordAuthFailure(phone, ip);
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
