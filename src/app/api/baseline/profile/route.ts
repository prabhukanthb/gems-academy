import {
  assertSameOriginWrite,
  clampProfileField,
  listAttemptSubmissions,
  profileFromAttempt,
  readLimitedJson,
  updateAttemptDetails,
} from "@/lib/baselineApi";
import { getSessionAttempt, unauthorized } from "@/lib/baselineSession";

export async function GET(request: Request) {
  try {
    const attempt = await getSessionAttempt(request);
    if (!attempt) return unauthorized();
    const profile = profileFromAttempt(attempt);
    const submissions = await listAttemptSubmissions(attempt.id);
    return Response.json({ profile, submissions });
  } catch (error) {
    console.error("baseline profile get failed", error);
    return Response.json({ error: "Could not load profile." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  const attempt = await getSessionAttempt(request);
  if (!attempt) return unauthorized();

  const parsed = await readLimitedJson(request, 8_192);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value as {
    name?: string;
    className?: string;
    school?: string;
    parentName?: string;
  };

  const name = clampProfileField(String(body.name ?? ""));
  const className = clampProfileField(String(body.className ?? ""));
  const school = clampProfileField(String(body.school ?? ""));
  const parentName = clampProfileField(String(body.parentName ?? ""));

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
    const profile = await updateAttemptDetails(attempt.id, {
      name,
      className,
      school,
      parentName,
    });
    return Response.json({ profile });
  } catch (error) {
    console.error("baseline profile save failed", error);
    return Response.json({ error: "Could not save details." }, { status: 500 });
  }
}
