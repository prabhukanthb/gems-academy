import { randomBytes } from "node:crypto";
import {
  getLevelMeta,
  type BaselineAnswer,
  type BaselineLevelId,
  type BaselineStudent,
  type LearnerProfile,
  type StoredSubmission,
  type SubmissionSummary,
} from "@/lib/baselineTest";
import { sql } from "@/lib/db";
import {
  createAttemptSession,
  newAttemptId,
  type AttemptRow,
} from "@/lib/baselineSession";

export type {
  LearnerProfile,
  StoredSubmission,
  SubmissionSummary,
};

type SubmissionRow = {
  id: string;
  phone: string;
  level: string;
  level_label: string;
  answers_json: string;
  answered_count: number;
  total: number;
  created_at: string | Date;
  attempt_id?: string | null;
  student_json?: string | null;
};

function newSubmissionId(): string {
  return randomBytes(24).toString("hex");
}

function attemptToProfile(attempt: AttemptRow): LearnerProfile {
  return {
    phone: attempt.phone,
    name: attempt.name,
    className: attempt.class_name,
    school: attempt.school,
    parentName: attempt.parent_name,
    profileComplete: true,
  };
}

export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.length < 10) return null;
  return digits.slice(-10);
}

export function assertSameOriginWrite(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site !== null) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  // Older clients may omit Sec-Fetch-Site; require a real Origin then.
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

const MAX_JSON_BYTES = 48_000;
const MAX_PROFILE_FIELD = 120;
const MAX_ANSWER_CHARS = 2_000;

async function readBodyCapped(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; text: string } | { ok: false; response: Response }> {
  const lengthHeader = request.headers.get("content-length");
  if (lengthHeader != null) {
    const declared = Number(lengthHeader);
    if (!Number.isFinite(declared) || declared < 0 || declared > maxBytes) {
      return {
        ok: false,
        response: Response.json(
          { error: "Request too large." },
          { status: 413 },
        ),
      };
    }
  }

  const body = request.body;
  if (!body) {
    return { ok: true, text: "" };
  }

  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    size += value.byteLength;
    if (size > maxBytes) {
      try {
        await reader.cancel();
      } catch {
        // ignore cancel errors
      }
      return {
        ok: false,
        response: Response.json(
          { error: "Request too large." },
          { status: 413 },
        ),
      };
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(merged) };
}

export async function readLimitedJson(
  request: Request,
  maxBytes = MAX_JSON_BYTES,
): Promise<{ ok: true; value: unknown } | { ok: false; response: Response }> {
  const capped = await readBodyCapped(request, maxBytes);
  if (!capped.ok) return capped;
  try {
    return { ok: true, value: JSON.parse(capped.text || "null") as unknown };
  } catch {
    return {
      ok: false,
      response: Response.json({ error: "Invalid JSON" }, { status: 400 }),
    };
  }
}

export function clampProfileField(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_PROFILE_FIELD) return null;
  return trimmed;
}

export function clampAnswerText(value: string): string {
  return value.slice(0, MAX_ANSWER_CHARS);
}

const MAX_ATTEMPTS_PER_HOUR = 30;
const MAX_SUBMISSIONS_GLOBAL_PER_HOUR = 80;

export async function assertAttemptCapacity(): Promise<void> {
  const rows = await sql<{ count: string | number }>(
    `select count(*)::int as count from baseline_attempts
     where created_at > now() - interval '1 hour'`,
  );
  if (Number(rows[0]?.count ?? 0) >= MAX_ATTEMPTS_PER_HOUR) {
    throw new Error("Too many exams starting right now. Please try again later.");
  }
}

export async function assertSubmissionCapacity(): Promise<void> {
  const rows = await sql<{ count: string | number }>(
    `select count(*)::int as count from baseline_submissions
     where created_at > now() - interval '1 hour'`,
  );
  if (Number(rows[0]?.count ?? 0) >= MAX_SUBMISSIONS_GLOBAL_PER_HOUR) {
    throw new Error("Too many submissions right now. Please try again later.");
  }
}

/**
 * Start a fresh exam sitting from the details the student just wrote.
 * Never opens an existing learner account by phone number alone.
 */
export async function beginExamAttempt(input: {
  phone: string;
  name: string;
  className: string;
  school: string;
  parentName: string;
}): Promise<{ profile: LearnerProfile; sessionToken: string }> {
  await assertAttemptCapacity();
  const attemptId = newAttemptId();
  await sql(
    `insert into baseline_attempts
      (id, name, class_name, school, phone, parent_name)
     values ($1, $2, $3, $4, $5, $6)`,
    [
      attemptId,
      input.name,
      input.className,
      input.school,
      input.phone,
      input.parentName,
    ],
  );

  // Learner row is only a FK anchor for submissions — never used for phone login.
  await sql(
    `insert into baseline_learners
      (phone, name, class_name, school, parent_name, profile_complete, updated_at)
     values ($1, $2, $3, $4, $5, true, now())
     on conflict (phone) do update set updated_at = now()`,
    [
      input.phone,
      input.name,
      input.className,
      input.school,
      input.parentName,
    ],
  );

  const sessionToken = await createAttemptSession(attemptId);
  return {
    profile: {
      phone: input.phone,
      name: input.name,
      className: input.className,
      school: input.school,
      parentName: input.parentName,
      profileComplete: true,
    },
    sessionToken,
  };
}

export async function updateAttemptDetails(
  attemptId: string,
  input: {
    name: string;
    className: string;
    school: string;
    parentName: string;
  },
): Promise<LearnerProfile> {
  const rows = await sql<AttemptRow>(
    `update baseline_attempts
     set name = $2, class_name = $3, school = $4, parent_name = $5
     where id = $1
     returning id, name, class_name, school, phone, parent_name`,
    [attemptId, input.name, input.className, input.school, input.parentName],
  );
  const attempt = rows[0];
  if (!attempt) throw new Error("Exam sitting not found. Start again.");
  return attemptToProfile(attempt);
}

export function profileFromAttempt(attempt: AttemptRow): LearnerProfile {
  return attemptToProfile(attempt);
}

export async function listAttemptSubmissions(
  attemptId: string,
): Promise<SubmissionSummary[]> {
  const rows = await sql<SubmissionRow>(
    `select id, phone, level, level_label, answers_json, answered_count, total, created_at
     from baseline_submissions
     where attempt_id = $1
     order by created_at desc
     limit 20`,
    [attemptId],
  );
  return rows.map((row) => ({
    id: row.id,
    level: row.level as BaselineLevelId,
    levelLabel: row.level_label,
    answeredCount: row.answered_count,
    total: row.total,
    createdAt:
      typeof row.created_at === "string"
        ? row.created_at
        : row.created_at.toISOString(),
  }));
}

export async function saveTestSubmission(input: {
  attempt: AttemptRow;
  level: BaselineLevelId;
  answers: BaselineAnswer[];
  answeredCount: number;
  total: number;
}): Promise<StoredSubmission> {
  const meta = getLevelMeta(input.level);
  const id = newSubmissionId();
  const student: BaselineStudent = {
    name: input.attempt.name,
    className: input.attempt.class_name,
    school: input.attempt.school,
    phone: input.attempt.phone,
    parentName: input.attempt.parent_name,
    level: input.level,
  };
  await sql(
    `insert into baseline_submissions
      (id, phone, level, level_label, answers_json, answered_count, total, attempt_id, student_json)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id,
      input.attempt.phone,
      input.level,
      meta.labelEn,
      JSON.stringify(input.answers),
      input.answeredCount,
      input.total,
      input.attempt.id,
      JSON.stringify(student),
    ],
  );
  return {
    id,
    phone: input.attempt.phone,
    level: input.level,
    levelLabel: meta.labelEn,
    answeredCount: input.answeredCount,
    total: input.total,
    createdAt: new Date().toISOString(),
    student,
    answers: input.answers,
  };
}

/** Capability-URL load: unguessable id only; no phone login. */
export async function getSubmissionById(
  id: string,
): Promise<StoredSubmission | null> {
  if (!/^[a-f0-9]{32,64}$/i.test(id) && !/^[0-9a-f-]{36}$/i.test(id)) {
    return null;
  }
  const rows = await sql<SubmissionRow>(
    `select id, phone, level, level_label, answers_json, answered_count, total, created_at, student_json
     from baseline_submissions
     where id = $1`,
    [id],
  );
  const row = rows[0];
  if (!row) return null;
  let answers: BaselineAnswer[] = [];
  try {
    answers = JSON.parse(row.answers_json) as BaselineAnswer[];
  } catch {
    answers = [];
  }
  let student: BaselineStudent | null = null;
  if (row.student_json) {
    try {
      student = JSON.parse(row.student_json) as BaselineStudent;
    } catch {
      student = null;
    }
  }
  if (!student) {
    student = {
      name: "",
      className: "",
      school: "",
      phone: row.phone,
      parentName: "",
      level: row.level as BaselineLevelId,
    };
  }
  return {
    id: row.id,
    phone: row.phone,
    level: row.level as BaselineLevelId,
    levelLabel: row.level_label,
    answeredCount: row.answered_count,
    total: row.total,
    createdAt:
      typeof row.created_at === "string"
        ? row.created_at
        : row.created_at.toISOString(),
    student,
    answers,
  };
}
