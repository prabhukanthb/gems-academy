import {
  assertSameOriginWrite,
  loginOrRegister,
  normalizePhone,
} from "@/lib/baselineApi";
import {
  createSession,
  sessionCookieHeader,
} from "@/lib/baselineSession";

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  let body: { phone?: string };
  try {
    body = (await request.json()) as { phone?: string };
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const phone = normalizePhone(String(body.phone ?? ""));
  if (!phone) {
    return Response.json(
      { error: "Enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }

  try {
    const result = await loginOrRegister(phone);
    const token = await createSession(phone);
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": sessionCookieHeader(token),
      },
    });
  } catch (error) {
    console.error("baseline login failed", error);
    return Response.json({ error: "Login failed. Try again." }, { status: 500 });
  }
}
