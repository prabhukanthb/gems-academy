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

type Body = {
  phone?: string;
  pin?: string;
  mode?: "login" | "register";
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

  if (!phone) {
    return Response.json(
      { error: "Enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }
  if (!pin) {
    return Response.json(
      { error: "Enter a 4–6 digit PIN." },
      { status: 400 },
    );
  }

  try {
    const profile =
      mode === "register"
        ? await registerWithPin(phone, pin)
        : await loginWithPin(phone, pin);

    const token = await createSession(phone);
    return new Response(JSON.stringify({ profile }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": sessionCookieHeader(token),
      },
    });
  } catch (error) {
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
