import {
  createSubmissionId,
  getLevelMeta,
  type BaselineAnswer,
  type BaselineLevelId,
  type LearnerProfile,
  type StoredSubmission,
  type SubmissionSummary,
} from "@/lib/baselineTest";
import { hashPin, verifyPin } from "@/lib/baselinePin";
import { sql } from "@/lib/db";

export type {
  LearnerProfile,
  StoredSubmission,
  SubmissionSummary,
};

type LearnerRow = {
  phone: string;
  name: string;
  class_name: string;
  school: string;
  parent_name: string;
  profile_complete: boolean | number | string;
  pin_hash?: string | null;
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
};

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

function isCompleteFlag(value: LearnerRow["profile_complete"]): boolean {
  return value === true || value === 1 || value === "t" || value === "true";
}

function mapLearner(row: LearnerRow): LearnerProfile {
  const name = row.name?.trim() ?? "";
  const className = row.class_name?.trim() ?? "";
  const school = row.school?.trim() ?? "";
  const parentName = row.parent_name?.trim() ?? "";
  const flagged = isCompleteFlag(row.profile_complete);
  const filled = Boolean(name && className && school && parentName);
  return {
    phone: row.phone,
    name,
    className,
    school,
    parentName,
    profileComplete: flagged && filled,
  };
}

export async function lookupPhone(phone: string): Promise<{ exists: boolean }> {
  const rows = await sql<{ phone: string }>(
    "select phone from baseline_learners where phone = $1",
    [phone],
  );
  return { exists: Boolean(rows[0]) };
}

const MAX_NEW_LEARNERS_PER_HOUR = 15;
const MAX_SUBMISSIONS_GLOBAL_PER_HOUR = 80;
const AUTH_ERROR = "Invalid mobile number or PIN.";

export async function assertSignupCapacity(): Promise<void> {
  const rows = await sql<{ count: string | number }>(
    `select count(*)::int as count from baseline_learners
     where created_at > now() - interval '1 hour'`,
  );
  if (Number(rows[0]?.count ?? 0) >= MAX_NEW_LEARNERS_PER_HOUR) {
    throw new Error("Signup is busy right now. Please try again later.");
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

/** Returning learners only — never creates or claims an account. */
export async function loginWithPin(
  phone: string,
  pin: string,
): Promise<LearnerProfile> {
  const rows = await sql<LearnerRow>(
    `select phone, name, class_name, school, parent_name, profile_complete, pin_hash
     from baseline_learners where phone = $1`,
    [phone],
  );
  const row = rows[0];
  // Same message whether missing, pre-PIN, or wrong PIN — avoids account probing.
  if (!row?.pin_hash || !verifyPin(pin, row.pin_hash)) {
    throw new Error(AUTH_ERROR);
  }
  return mapLearner(row);
}

/**
 * New learner signup (or reclaim of a pre-PIN row) — caller must already
 * validate the academy invite code.
 */
export async function registerWithPin(
  phone: string,
  pin: string,
): Promise<LearnerProfile> {
  const rows = await sql<LearnerRow>(
    `select phone, name, class_name, school, parent_name, profile_complete, pin_hash
     from baseline_learners where phone = $1`,
    [phone],
  );
  const row = rows[0];

  if (row?.pin_hash) {
    throw new Error("This mobile number is already registered. Sign in with your PIN.");
  }

  const pinHash = hashPin(pin);

  if (row && !row.pin_hash) {
    await sql(
      `update baseline_learners
       set pin_hash = $2, updated_at = now()
       where phone = $1 and pin_hash is null`,
      [phone, pinHash],
    );
    const profile = await getProfile(phone);
    if (!profile) throw new Error("Could not finish registration.");
    return profile;
  }

  await assertSignupCapacity();
  await sql(
    `insert into baseline_learners (phone, pin_hash, updated_at)
     values ($1, $2, now())`,
    [phone, pinHash],
  );
  const created = await getProfile(phone);
  if (!created) throw new Error("Could not create account.");
  return created;
}

export async function saveProfile(input: {
  phone: string;
  name: string;
  className: string;
  school: string;
  parentName: string;
}): Promise<LearnerProfile> {
  await sql(
    `insert into baseline_learners (phone, name, class_name, school, parent_name, profile_complete, updated_at)
     values ($1, $2, $3, $4, $5, true, now())
     on conflict (phone) do update set
       name = excluded.name,
       class_name = excluded.class_name,
       school = excluded.school,
       parent_name = excluded.parent_name,
       profile_complete = true,
       updated_at = now()`,
    [input.phone, input.name, input.className, input.school, input.parentName],
  );
  const rows = await sql<LearnerRow>(
    "select phone, name, class_name, school, parent_name, profile_complete from baseline_learners where phone = $1",
    [input.phone],
  );
  return mapLearner(rows[0]!);
}

export async function getProfile(
  phone: string,
): Promise<LearnerProfile | null> {
  const rows = await sql<LearnerRow>(
    "select phone, name, class_name, school, parent_name, profile_complete from baseline_learners where phone = $1",
    [phone],
  );
  return rows[0] ? mapLearner(rows[0]) : null;
}

export async function listSubmissions(
  phone: string,
): Promise<SubmissionSummary[]> {
  const rows = await sql<SubmissionRow>(
    `select id, phone, level, level_label, answers_json, answered_count, total, created_at
     from baseline_submissions
     where phone = $1
     order by created_at desc
     limit 50`,
    [phone],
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
  phone: string;
  level: BaselineLevelId;
  answers: BaselineAnswer[];
  answeredCount: number;
  total: number;
}): Promise<StoredSubmission> {
  const profile = await getProfile(input.phone);
  if (!profile || !profile.profileComplete) {
    throw new Error("Complete your student details before taking a test.");
  }
  const meta = getLevelMeta(input.level);
  const id = createSubmissionId();
  await sql(
    `insert into baseline_submissions
      (id, phone, level, level_label, answers_json, answered_count, total)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      input.phone,
      input.level,
      meta.labelEn,
      JSON.stringify(input.answers),
      input.answeredCount,
      input.total,
    ],
  );
  return {
    id,
    phone: input.phone,
    level: input.level,
    levelLabel: meta.labelEn,
    answeredCount: input.answeredCount,
    total: input.total,
    createdAt: new Date().toISOString(),
    student: {
      name: profile.name,
      className: profile.className,
      school: profile.school,
      phone: profile.phone,
      parentName: profile.parentName,
      level: input.level,
    },
    answers: input.answers,
  };
}

export async function getSubmissionForPhone(
  id: string,
  phone: string,
): Promise<StoredSubmission | null> {
  const rows = await sql<SubmissionRow>(
    `select id, phone, level, level_label, answers_json, answered_count, total, created_at
     from baseline_submissions
     where id = $1 and phone = $2`,
    [id, phone],
  );
  const row = rows[0];
  if (!row) return null;
  const profile = await getProfile(phone);
  if (!profile) return null;
  let answers: BaselineAnswer[] = [];
  try {
    answers = JSON.parse(row.answers_json) as BaselineAnswer[];
  } catch {
    answers = [];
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
    student: {
      name: profile.name,
      className: profile.className,
      school: profile.school,
      phone: profile.phone,
      parentName: profile.parentName,
      level: row.level as BaselineLevelId,
    },
    answers,
  };
}
