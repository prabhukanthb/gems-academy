import {
  assertSameOriginWrite,
  loginOrRegisterByPhone,
  normalizePhone,
  readLimitedJson,
} from "@/lib/baselineApi";
import {
  createSession,
  sessionCookieHeader,
} from "@/lib/baselineSession";
import {
  beginAuthAttempt,
  clearAuthFailures,
  withAuthDelay,
} from "@/lib/baselineThrottle";

type Body = {
  phone?: string;
};

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  const parsed = await readLimitedJson(request, 2_048);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value as Body;

  const phone = normalizePhone(String(body.phone ?? ""));
  if (!phone) {
    return Response.json(
      { error: "Enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }

  const locked = await beginAuthAttempt(phone);
  if (locked) return locked;

  try {
    const profile = await withAuthDelay(() => loginOrRegisterByPhone(phone));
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
    const message =
      error instanceof Error ? error.message : "Could not continue. Try again.";
    const status =
      message.includes("busy") || message.includes("Too many") ? 429 : 500;
    if (status === 500) console.error("baseline login failed", error);
    return Response.json(
      { error: status === 500 ? "Could not continue. Try again." : message },
      { status },
    );
  }
}
