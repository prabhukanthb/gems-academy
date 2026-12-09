import {
  assertSameOriginWrite,
  saveTestSubmission,
} from "@/lib/baselineApi";
import { getSessionPhone, unauthorized } from "@/lib/baselineSession";
import type { BaselineAnswer, BaselineLevelId } from "@/lib/baselineTest";
import { getQuestions } from "@/lib/baselineTest";

const LEVELS = new Set(["beginner", "elementary", "standard"]);

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  const phone = await getSessionPhone(request);
  if (!phone) return unauthorized();

  let body: {
    level?: string;
    answers?: BaselineAnswer[];
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const level = String(body.level ?? "") as BaselineLevelId;
  if (!LEVELS.has(level)) {
    return Response.json({ error: "Choose a valid level." }, { status: 400 });
  }

  const expected = getQuestions(level);
  const answers = Array.isArray(body.answers) ? body.answers : [];
  if (answers.length !== expected.length) {
    return Response.json(
      { error: "Incomplete answers payload." },
      { status: 400 },
    );
  }

  const answeredCount = answers.filter((a) =>
    Boolean(a.response?.trim()),
  ).length;
  if (answeredCount === 0) {
    return Response.json(
      { error: "Answer at least one question before saving." },
      { status: 400 },
    );
  }

  try {
    const submission = await saveTestSubmission({
      phone,
      level,
      answers,
      answeredCount,
      total: expected.length,
    });
    return Response.json({ submission });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not save the test.";
    console.error("baseline submit failed", error);
    return Response.json({ error: message }, { status: 500 });
  }
}
