import {
  assertSameOriginWrite,
  beginExamAttempt,
  clampProfileField,
  normalizePhone,
  readLimitedJson,
} from "@/lib/baselineApi";
import { sessionCookieHeader } from "@/lib/baselineSession";

type Body = {
  phone?: string;
  name?: string;
  className?: string;
  school?: string;
  parentName?: string;
};

/** Starts a new exam sitting from student details — never phone-only login. */
export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  const parsed = await readLimitedJson(request, 8_192);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value as Body;

  const phone = normalizePhone(String(body.phone ?? ""));
  const name = clampProfileField(String(body.name ?? ""));
  const className = clampProfileField(String(body.className ?? ""));
  const school = clampProfileField(String(body.school ?? ""));
  const parentName = clampProfileField(String(body.parentName ?? ""));

  if (!phone) {
    return Response.json(
      { error: "Enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }
  if (!name || !className || !school || !parentName) {
    return Response.json(
      {
        error:
          "Please fill every student detail field (each under 120 characters).",
      },
      { status: 400 },
    );
  }

  try {
    const { profile, sessionToken } = await beginExamAttempt({
      phone,
      name,
      className,
      school,
      parentName,
    });
    return new Response(JSON.stringify({ profile }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": sessionCookieHeader(sessionToken),
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not start the exam.";
    const status =
      message.includes("Too many") || message.includes("busy") ? 429 : 500;
    if (status === 500) console.error("baseline begin failed", error);
    return Response.json(
      { error: status === 500 ? "Could not start the exam." : message },
      { status },
    );
  }
}
