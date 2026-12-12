import {
  assertSameOriginWrite,
  assertSubmissionCapacity,
  clampAnswerText,
  readLimitedJson,
  saveTestSubmission,
} from "@/lib/baselineApi";
import { sql } from "@/lib/db";
import { getSessionPhone, unauthorized } from "@/lib/baselineSession";
import type { BaselineAnswer, BaselineLevelId } from "@/lib/baselineTest";
import { getQuestions } from "@/lib/baselineTest";

const LEVELS = new Set(["beginner", "elementary", "standard"]);
const MAX_SUBMISSIONS_PER_HOUR = 20;

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  const phone = await getSessionPhone(request);
  if (!phone) return unauthorized();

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
     where phone = $1 and created_at > now() - interval '1 hour'`,
    [phone],
  );
  const recentCount = Number(recent[0]?.count ?? 0);
  if (recentCount >= MAX_SUBMISSIONS_PER_HOUR) {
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
      phone,
      level,
      answers: normalized,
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
