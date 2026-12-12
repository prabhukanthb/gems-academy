import {
  assertSameOriginWrite,
  assertSubmissionCapacity,
  clampAnswerText,
  readLimitedJson,
  saveTestSubmission,
} from "@/lib/baselineApi";
import { sql } from "@/lib/db";
import { getSessionAttempt, unauthorized } from "@/lib/baselineSession";
import type { BaselineAnswer, BaselineLevelId } from "@/lib/baselineTest";
import { getQuestions } from "@/lib/baselineTest";

const LEVELS = new Set(["beginner", "elementary", "standard"]);
const MAX_SUBMISSIONS_PER_ATTEMPT_HOUR = 10;

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  const attempt = await getSessionAttempt(request);
  if (!attempt) return unauthorized();

  try {
    await assertSubmissionCapacity();
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Too many submissions. Try again later.";
    return Response.json({ error: message }, { status: 429 });
  }

  const recent = await sql<{ count: string | number }>(
    `select count(*)::int as count from baseline_submissions
     where attempt_id = $1 and created_at > now() - interval '1 hour'`,
    [attempt.id],
  );
  if (Number(recent[0]?.count ?? 0) >= MAX_SUBMISSIONS_PER_ATTEMPT_HOUR) {
    return Response.json(
      { error: "Too many submissions. Try again later." },
      { status: 429 },
    );
  }

  const parsed = await readLimitedJson(request);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value as {
    level?: string;
    answers?: BaselineAnswer[];
  };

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

  const normalized: BaselineAnswer[] = expected.map((q, i) => {
    const incoming = answers[i];
    return {
      questionId: q.id,
      number: q.number,
      section: q.section,
      prompt: q.prompt,
      response: clampAnswerText(String(incoming?.response ?? "")),
    };
  });

  const answeredCount = normalized.filter((a) =>
    Boolean(a.response.trim()),
  ).length;
  if (answeredCount === 0) {
    return Response.json(
      { error: "Answer at least one question before saving." },
      { status: 400 },
    );
  }

  try {
    const submission = await saveTestSubmission({
      attempt,
      level,
      answers: normalized,
      answeredCount,
      total: expected.length,
    });
    return Response.json({ submission });
  } catch (error) {
    console.error("baseline submit failed", error);
    return Response.json({ error: "Could not save the test." }, { status: 500 });
  }
}
