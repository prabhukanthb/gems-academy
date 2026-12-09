export type BaselineStudent = {
  name: string;
  className: string;
  school: string;
  phone: string;
  parentName: string;
};

export type BaselineAnswer = {
  prompt: string;
  response: string;
};

export type BaselineSubmission = {
  id: string;
  createdAt: string;
  student: BaselineStudent;
  answers: BaselineAnswer[];
  answeredCount: number;
  total: number;
};

/** Paper BASE LINE TEST prompts (1–25). Students rewrite each in correct English. */
export const baselinePrompts: string[] = [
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
];

export const BASELINE_TOTAL = baselinePrompts.length;
export const BASELINE_STORAGE_KEY = "gems-baseline-submissions";

export function createSubmissionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `bl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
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
