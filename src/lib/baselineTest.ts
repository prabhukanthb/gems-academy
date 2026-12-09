export type BaselineLevelId = "beginner" | "elementary" | "standard";

export type BaselineStudent = {
  name: string;
  className: string;
  school: string;
  phone: string;
  parentName: string;
  level: BaselineLevelId | "";
};

export type BaselineAnswer = {
  questionId: string;
  number: number;
  section?: string;
  prompt: string;
  response: string;
};

export type BaselineSubmission = {
  id: string;
  createdAt: string;
  level: BaselineLevelId;
  levelLabel: string;
  student: BaselineStudent;
  answers: BaselineAnswer[];
  answeredCount: number;
  total: number;
};

export type LearnerProfile = {
  phone: string;
  name: string;
  className: string;
  school: string;
  parentName: string;
  profileComplete: boolean;
};

export type SubmissionSummary = {
  id: string;
  level: BaselineLevelId;
  levelLabel: string;
  answeredCount: number;
  total: number;
  createdAt: string;
};

export type StoredSubmission = SubmissionSummary & {
  phone: string;
  student: BaselineStudent;
  answers: BaselineAnswer[];
};

export type QuestionKind = "text" | "textarea" | "dual" | "choice" | "yesno";

export type BaselineQuestion = {
  id: string;
  number: number;
  section?: string;
  prompt: string;
  kind: QuestionKind;
  options?: string[];
  hint?: string;
};

export const baselineLevels: {
  id: BaselineLevelId;
  labelEn: string;
  labelTe: string;
  titleEn: string;
  titleTe: string;
}[] = [
  {
    id: "beginner",
    labelEn: "Beginner",
    labelTe: "బిగినర్",
    titleEn: "BASE LINE TEST",
    titleTe: "బేస్ లైన్ పరీక్ష",
  },
  {
    id: "elementary",
    labelEn: "Elementary",
    labelTe: "ఎలిమెంటరీ",
    titleEn: "Learner's Initial Status",
    titleTe: "నేర్చుకునేవారి ప్రారంభ స్థితి",
  },
  {
    id: "standard",
    labelEn: "Standard",
    labelTe: "స్టాండర్డ్",
    titleEn: "Base line Test for Standard",
    titleTe: "స్టాండర్డ్ బేస్ లైన్ పరీక్ష",
  },
];

/** Beginner paper: rewrite each spoken-English sentence correctly. */
export const beginnerQuestions: BaselineQuestion[] = [
  "Your name is what sir?",
  "My father name is.......",
  "My brother like sweets.",
  "I had two brothers...",
  "My hobbies are reading books.",
  "Which like you go sir?",
  "Holes not there for the board.",
  "I got 18 after also.",
  "Take books back finish aftera sir?",
  "I am not hadding Home Work in 3nd class.",
  "If we make noise, other classes will disturb.",
  "Yesterday first trip going after Spoken English kept.",
  "Today first trip not going also Spoken English kept.",
  "Really I not talking sir.",
  "We doesn't got books.",
  "Line leava sir? No line leava sir?",
  "One line leave and writa sir?",
  "Again writa sir?",
  "My pen is not falling.",
  "I am beating the rules.",
  "From nursery I will write with left hand only.",
  "Yesterday not came three numbers.",
  "Mistakes go means do what sir?",
  "Yesterday I am absent.",
  "I missed the bus means my daddy dropped means..... I late coming.",
].map((prompt, index) => ({
  id: `beg-${index + 1}`,
  number: index + 1,
  section: "Sentence correction",
  prompt,
  kind: "text" as const,
  hint: "Write the corrected sentence",
}));

/** Elementary paper: GEMS — Learner's Initial Status. */
export const elementaryQuestions: BaselineQuestion[] = [
  {
    id: "el-1",
    number: 1,
    section: "Listening",
    prompt: "How many English Movies have you seen till today?",
    kind: "text",
  },
  {
    id: "el-2",
    number: 2,
    section: "Listening",
    prompt: "Can you name 2 of the latest movies you have seen?",
    kind: "dual",
  },
  {
    id: "el-3",
    number: 3,
    section: "Listening",
    prompt: "Which English TV Programs do you watch regularly?",
    kind: "text",
  },
  {
    id: "el-4",
    number: 4,
    section: "Listening",
    prompt: "How much of the dialogues do you understand?",
    kind: "choice",
    options: ["A) 20%", "B) 40%", "C) 60%", "D) 80%"],
  },
  {
    id: "el-5",
    number: 5,
    section: "Listening",
    prompt:
      "Have you taken any Standard Test on your Listening Comprehension level? What was the test?",
    kind: "text",
  },
  {
    id: "el-6",
    number: 6,
    section: "Speaking",
    prompt:
      "How many times have you recorded your speech in English and viewed your performance on a video? When was the last time you recorded your voice?",
    kind: "text",
  },
  {
    id: "el-7",
    number: 7,
    section: "Speaking",
    prompt:
      "Are you satisfied with your Spoken English? Style, Pronunciation, Body language, Vocabulary, Grammar...?",
    kind: "text",
  },
  {
    id: "el-8",
    number: 8,
    section: "Speaking",
    prompt: "Have you taken any Standard Test on your Speaking Skills? What was it?",
    kind: "text",
  },
  {
    id: "el-9",
    number: 9,
    section: "Reading",
    prompt: "How many books (periodicals / novels) in English have you read?",
    kind: "text",
  },
  {
    id: "el-10",
    number: 10,
    section: "Reading",
    prompt: "Can you name 2 of the books you have read recently?",
    kind: "dual",
  },
  {
    id: "el-11",
    number: 11,
    section: "Reading",
    prompt: "What is your Reading Speed?",
    kind: "text",
  },
  {
    id: "el-12",
    number: 12,
    section: "Reading",
    prompt:
      "Have you taken any Standard Test on your Reading Comprehension? What was it?",
    kind: "text",
  },
  {
    id: "el-13",
    number: 13,
    section: "Writing",
    prompt:
      "Have you ever written about something you fell deeply about in English? What was it about?",
    kind: "text",
  },
  {
    id: "el-14",
    number: 14,
    section: "Writing",
    prompt:
      "Are you satisfied with your Written English? Style, Grammar, Punctuation, Vocabulary...?",
    kind: "text",
  },
  {
    id: "el-15",
    number: 15,
    section: "Writing",
    prompt: "Do you think your Handwriting needs some improvement?",
    kind: "text",
  },
  {
    id: "el-16",
    number: 16,
    section: "Grammar",
    prompt: "How good are you at English Grammar?",
    kind: "choice",
    options: ["A) Good", "B) Very Good", "C) Excellent"],
  },
  {
    id: "el-17",
    number: 17,
    section: "Grammar",
    prompt: "Have you taken any Standard Test on English Grammar? What was it?",
    kind: "text",
  },
  {
    id: "el-18",
    number: 18,
    section: "Grammar",
    prompt: "Do you think your Grammar needs some more improvement?",
    kind: "text",
  },
  {
    id: "el-19",
    number: 19,
    section: "Vocabulary",
    prompt: "What is the size of your vocabulary? 2,000 – 20,000",
    kind: "text",
  },
  {
    id: "el-20",
    number: 20,
    section: "Vocabulary",
    prompt:
      "Which Word Games do you play? (puzzles in newspapers / computer games....)",
    kind: "text",
  },
  {
    id: "el-21",
    number: 21,
    section: "Vocabulary",
    prompt: "Do you think you need to increase your Vocabulary?",
    kind: "text",
  },
  {
    id: "el-22",
    number: 22,
    section: "General",
    prompt:
      "Your achievements in English Language Competitions: (Elocution / Debate / G.D...)",
    kind: "text",
  },
  {
    id: "el-23",
    number: 23,
    section: "General",
    prompt:
      "Your special skills making use of English: (Poetry / Essays / Articles to News Papers, Periodicals...)",
    kind: "text",
  },
  {
    id: "el-24",
    number: 24,
    section: "Career",
    prompt:
      "What do you want to become? Your plans for the next 5 / 10 / 15 years...",
    kind: "text",
  },
  {
    id: "el-25",
    number: 25,
    section: "Career",
    prompt:
      "Are you interested in improving your English skills to such an extent as to help others?",
    kind: "text",
  },
  {
    id: "el-26",
    number: 26,
    section: "Career",
    prompt:
      "Do you think International Standard English is necessary for reaching your goal?",
    kind: "yesno",
  },
];

/** Standard paper: GEMS — Learner's Details / Base line Test for Standard. */
export const standardQuestions: BaselineQuestion[] = [
  {
    id: "std-1",
    number: 1,
    section: "Learner's Details",
    prompt: "Your School, Junior College highlights",
    kind: "textarea",
  },
  {
    id: "std-2",
    number: 2,
    section: "Learner's Details",
    prompt: "Your experiences in this college",
    kind: "textarea",
  },
  {
    id: "std-3",
    number: 3,
    section: "Learner's Details",
    prompt:
      "Qualifications, Knowledge and Skills that are required for reaching your goal",
    kind: "textarea",
  },
  {
    id: "std-4",
    number: 4,
    section: "Learner's Details",
    prompt:
      "Knowledge and Skills that you already have for reaching your goal",
    kind: "textarea",
  },
  {
    id: "std-5",
    number: 5,
    section: "Learner's Details",
    prompt:
      "Knowledge and Skills that you have to acquire for reaching your goal",
    kind: "textarea",
  },
  {
    id: "std-6",
    number: 6,
    section: "Learner's Details",
    prompt:
      "Do you have a clear idea where and from whom you can get these required skills for reaching your goal?",
    kind: "textarea",
  },
];

export const questionsByLevel: Record<BaselineLevelId, BaselineQuestion[]> = {
  beginner: beginnerQuestions,
  elementary: elementaryQuestions,
  standard: standardQuestions,
};

export const BASELINE_STORAGE_KEY = "gems-baseline-submissions";

export function getLevelMeta(level: BaselineLevelId) {
  return baselineLevels.find((item) => item.id === level)!;
}

export function getQuestions(level: BaselineLevelId): BaselineQuestion[] {
  return questionsByLevel[level];
}

export function createSubmissionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `bl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function emptyAnswers(level: BaselineLevelId): Record<string, string> {
  const map: Record<string, string> = {};
  for (const q of getQuestions(level)) {
    map[q.id] = q.kind === "dual" ? "|||" : "";
  }
  return map;
}

export function dualParts(value: string): [string, string] {
  const [a = "", b = ""] = value.split("|||", 2);
  return [a, b];
}

export function joinDual(a: string, b: string): string {
  return `${a}|||${b}`;
}

export function formatResponse(question: BaselineQuestion, raw: string): string {
  if (question.kind === "dual") {
    const [a, b] = dualParts(raw);
    const lines = [
      a.trim() ? `1. ${a.trim()}` : "",
      b.trim() ? `2. ${b.trim()}` : "",
    ].filter(Boolean);
    return lines.join("\n");
  }
  return raw.trim();
}

export function isAnswered(question: BaselineQuestion, raw: string): boolean {
  if (question.kind === "dual") {
    const [a, b] = dualParts(raw);
    return Boolean(a.trim() || b.trim());
  }
  return Boolean(raw.trim());
}

export function loadSubmissions(): BaselineSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BASELINE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BaselineSubmission[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSubmission(submission: BaselineSubmission): void {
  const all = loadSubmissions().filter((item) => item.id !== submission.id);
  all.unshift(submission);
  window.localStorage.setItem(
    BASELINE_STORAGE_KEY,
    JSON.stringify(all.slice(0, 40)),
  );
}

export function getSubmission(id: string): BaselineSubmission | null {
  return loadSubmissions().find((item) => item.id === id) ?? null;
}
