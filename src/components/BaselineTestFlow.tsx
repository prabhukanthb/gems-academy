"use client";

import { useRouter } from "next/navigation";
import {
  useMemo,
  useState,
  type FormEvent,
  type HTMLAttributes,
} from "react";
import {
  baselineLevels,
  createSubmissionId,
  dualParts,
  emptyAnswers,
  formatResponse,
  getLevelMeta,
  getQuestions,
  isAnswered,
  joinDual,
  saveSubmission,
  type BaselineLevelId,
  type BaselineQuestion,
  type BaselineStudent,
} from "@/lib/baselineTest";

type Step = "register" | "test";

const emptyStudent: BaselineStudent = {
  name: "",
  className: "",
  school: "",
  phone: "",
  parentName: "",
  level: "",
};

export function BaselineTestFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("register");
  const [student, setStudent] = useState<BaselineStudent>(emptyStudent);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const level = student.level as BaselineLevelId | "";
  const questions = useMemo(
    () => (level ? getQuestions(level) : []),
    [level],
  );
  const total = questions.length;
  const answeredCount = useMemo(
    () =>
      questions.filter((question) =>
        isAnswered(question, answers[question.id] ?? ""),
      ).length,
    [answers, questions],
  );

  function updateStudent<K extends keyof BaselineStudent>(
    key: K,
    value: BaselineStudent[K],
  ) {
    setStudent((prev) => ({ ...prev, [key]: value }));
  }

  function setAnswer(questionId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function onRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const name = student.name.trim();
    const className = student.className.trim();
    const school = student.school.trim();
    const phone = student.phone.trim();
    const parentName = student.parentName.trim();
    const picked = student.level;

    if (!name || !className || !school || !phone || !parentName || !picked) {
      setError(
        "Please fill every field and choose Beginner, Elementary, or Standard. / అన్ని ఫీల్డ్‌లు నింపి Beginner / Elementary / Standard ఎంచుకోండి.",
      );
      return;
    }

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError(
        "Enter a valid phone number (at least 10 digits). / సరైన ఫోన్ నంబర్ ఇవ్వండి.",
      );
      return;
    }

    setStudent({
      name,
      className,
      school,
      phone,
      parentName,
      level: picked,
    });
    setAnswers(emptyAnswers(picked));
    setStep("test");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function onSubmitTest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!level) return;
    setSaving(true);

    if (answeredCount === 0) {
      setError(
        "Answer at least one question, then submit. / కనీసం ఒక ప్రశ్నకు సమాధానం ఇచ్చి సమర్పించండి.",
      );
      setSaving(false);
      return;
    }

    const meta = getLevelMeta(level);
    const id = createSubmissionId();
    const submission = {
      id,
      createdAt: new Date().toISOString(),
      level,
      levelLabel: meta.labelEn,
      student: { ...student, level },
      answers: questions.map((question) => ({
        questionId: question.id,
        number: question.number,
        section: question.section,
        prompt: question.prompt,
        response: formatResponse(question, answers[question.id] ?? ""),
      })),
      answeredCount,
      total,
    };

    try {
      saveSubmission(submission);
      router.push(`/learning/baseline/result?id=${encodeURIComponent(id)}`);
    } catch {
      setError(
        "Could not save your test on this device. Try again. / ఈ పరికరంపై సేవ్ కాలేదు. మళ్లీ ప్రయత్నించండి.",
      );
      setSaving(false);
    }
  }

  if (step === "register") {
    return (
      <form className="anim-enter mt-8 space-y-4" onSubmit={onRegister} noValidate>
        <div className="rounded-2xl border border-[#e0c878]/70 bg-[#fffdf6] p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#8f6a1c]">
                Step 1 · దశ 1
              </p>
              <h2 className="font-display mt-1 text-xl font-bold text-[#0d355f]">
                Student details
              </h2>
              <p className="font-telugu text-sm text-[#4a6a8a]">విద్యార్థి వివరాలు</p>
            </div>
            <ScoreBadge answered={null} total={25} />
          </div>

          <fieldset className="mt-5">
            <legend className="text-sm font-medium text-[#0d355f]">
              Level <span className="text-[#b01e2e]">*</span>
              <span className="font-telugu ml-2 font-normal text-[#4a6a8a]">
                స్థాయి
              </span>
            </legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {baselineLevels.map((item) => {
                const active = student.level === item.id;
                return (
                  <label
                    key={item.id}
                    className={`cursor-pointer rounded-2xl border-2 px-4 py-3 transition-colors ${
                      active
                        ? "border-[#1a4f8a] bg-[#1a4f8a]/8"
                        : "border-[#c5d8e8] bg-white hover:border-[#1a4f8a]/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="level"
                      value={item.id}
                      checked={active}
                      onChange={() => updateStudent("level", item.id)}
                      className="sr-only"
                    />
                    <span className="font-display block text-base font-bold text-[#0d355f]">
                      {item.labelEn}
                    </span>
                    <span className="font-telugu text-sm text-[#4a6a8a]">
                      {item.labelTe}
                    </span>
                    <span className="mt-1 block text-xs text-[#3a5a7a]">
                      {item.titleEn}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field
              labelEn="Name"
              labelTe="పేరు"
              value={student.name}
              onChange={(v) => updateStudent("name", v)}
              autoComplete="name"
              required
            />
            <Field
              labelEn="Class"
              labelTe="తరగతి"
              value={student.className}
              onChange={(v) => updateStudent("className", v)}
              placeholder="e.g. 7th / Intermediate"
              required
            />
            <Field
              labelEn="School"
              labelTe="పాఠశాల"
              value={student.school}
              onChange={(v) => updateStudent("school", v)}
              required
            />
            <Field
              labelEn="Phone"
              labelTe="ఫోన్"
              value={student.phone}
              onChange={(v) => updateStudent("phone", v)}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
            />
            <Field
              labelEn="Father / Mother Name"
              labelTe="తండ్రి / తల్లి పేరు"
              value={student.parentName}
              onChange={(v) => updateStudent("parentName", v)}
              className="sm:col-span-2"
              required
            />
          </div>

          {error ? (
            <p
              className="mt-4 rounded-lg bg-[#b01e2e]/10 px-3 py-2 text-sm text-[#b01e2e]"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="mt-6 w-full rounded-full bg-[#1a4f8a] px-6 py-3 font-display text-base font-extrabold tracking-wide text-white shadow-md transition-transform hover:-translate-y-0.5 sm:w-auto"
          >
            Start baseline test · పరీక్ష ప్రారంభించండి
          </button>
        </div>
      </form>
    );
  }

  const meta = getLevelMeta(level as BaselineLevelId);
  let lastSection = "";

  return (
    <form className="anim-enter mt-6 space-y-5" onSubmit={onSubmitTest} noValidate>
      <div className="rounded-2xl border border-[#c5d8e8] bg-white/80 p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#1a4f8a]">
              Step 2 · దశ 2 · {meta.labelEn}
            </p>
            <h2 className="font-display mt-1 text-xl font-bold text-[#0d355f]">
              {level === "beginner"
                ? "Correct each sentence"
                : level === "elementary"
                  ? "Learner’s Initial Status"
                  : "Learner’s Details"}
            </h2>
            <p className="font-telugu text-sm text-[#4a6a8a]">
              {level === "beginner"
                ? "ప్రతి వాక్యాన్ని సరిగ్గా రాయండి"
                : level === "elementary"
                  ? "నేర్చుకునేవారి ప్రారంభ స్థితి"
                  : "నేర్చుకునేవారి వివరాలు"}
            </p>
            <p className="mt-2 text-sm text-[#3a5a7a]">
              {student.name} · Class {student.className} · {student.school}
            </p>
          </div>
          <ScoreBadge answered={answeredCount} total={total} />
        </div>
        <button
          type="button"
          onClick={() => {
            setStep("register");
            setError("");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="mt-3 text-sm font-semibold text-[#1a4f8a] underline-offset-2 hover:underline"
        >
          ← Edit student details · వివరాలు మార్చండి
        </button>
      </div>

      <div className="space-y-4">
        {questions.map((question) => {
          const showSection =
            Boolean(question.section) && question.section !== lastSection;
          if (question.section) lastSection = question.section;
          return (
            <div key={question.id}>
              {showSection ? (
                <h3 className="mb-2 font-display text-sm font-extrabold uppercase tracking-[0.18em] text-[#8f6a1c]">
                  {question.section}
                </h3>
              ) : null}
              <QuestionCard
                question={question}
                value={answers[question.id] ?? ""}
                onChange={(value) => setAnswer(question.id, value)}
                beginner={level === "beginner"}
              />
            </div>
          );
        })}
      </div>

      {error ? (
        <p
          className="rounded-lg bg-[#b01e2e]/10 px-3 py-2 text-sm text-[#b01e2e]"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <div className="sticky bottom-3 z-20 rounded-2xl border border-[#1a4f8a]/20 bg-white/95 p-3 shadow-lg backdrop-blur-sm sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-[#1e7a3a] px-6 py-3.5 font-display text-base font-extrabold tracking-wide text-white shadow-md transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
        >
          {saving
            ? "Saving… · సేవ్ అవుతోంది…"
            : "Submit & preview result · సమర్పించి ఫలితం చూడండి"}
        </button>
      </div>
    </form>
  );
}

function QuestionCard({
  question,
  value,
  onChange,
  beginner,
}: {
  question: BaselineQuestion;
  value: string;
  onChange: (value: string) => void;
  beginner: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#c5d8e8] bg-white/75 p-4 shadow-sm">
      <p className="font-display text-sm font-bold text-[#8f6a1c]">
        {question.number}.
      </p>
      <p className="mt-1 text-base font-semibold leading-snug text-[#0d355f]">
        {question.prompt}
      </p>

      {question.kind === "text" ? (
        <label className="mt-3 block text-sm text-[#4a6a8a]">
          {beginner
            ? "Your correct English · మీ సరైన ఇంగ్లీష్"
            : "Ans · సమాధానం"}
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#c5d8e8] bg-[#fffdf6] px-3 py-2.5 text-base text-[#1a2a3a] outline-none focus:border-[#1e7a3a]"
            placeholder={
              beginner
                ? "Write the corrected sentence here…"
                : "Type your answer…"
            }
            autoComplete="off"
          />
        </label>
      ) : null}

      {question.kind === "textarea" ? (
        <label className="mt-3 block text-sm text-[#4a6a8a]">
          Ans · సమాధానం
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={6}
            className="mt-1 w-full rounded-xl border border-[#c5d8e8] bg-[#fffdf6] px-3 py-2.5 text-base leading-relaxed text-[#1a2a3a] outline-none focus:border-[#1e7a3a]"
            placeholder="Write your answer here…"
            autoComplete="off"
          />
        </label>
      ) : null}

      {question.kind === "dual" ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {([0, 1] as const).map((part) => {
            const parts = dualParts(value);
            return (
              <label key={part} className="block text-sm text-[#4a6a8a]">
                {part + 1}.
                <input
                  value={parts[part]}
                  onChange={(e) => {
                    const next = [...dualParts(value)] as [string, string];
                    next[part] = e.target.value;
                    onChange(joinDual(next[0], next[1]));
                  }}
                  className="mt-1 w-full rounded-xl border border-[#c5d8e8] bg-[#fffdf6] px-3 py-2.5 text-base text-[#1a2a3a] outline-none focus:border-[#1e7a3a]"
                  placeholder={`Item ${part + 1}`}
                  autoComplete="off"
                />
              </label>
            );
          })}
        </div>
      ) : null}

      {question.kind === "choice" ? (
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup">
          {(question.options ?? []).map((option) => {
            const active = value === option;
            return (
              <label
                key={option}
                className={`cursor-pointer rounded-full border px-3 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "border-[#1a4f8a] bg-[#1a4f8a] text-white"
                    : "border-[#c5d8e8] bg-white text-[#0d355f] hover:border-[#1a4f8a]/50"
                }`}
              >
                <input
                  type="radio"
                  className="sr-only"
                  name={question.id}
                  checked={active}
                  onChange={() => onChange(option)}
                />
                {option}
              </label>
            );
          })}
        </div>
      ) : null}

      {question.kind === "yesno" ? (
        <div className="mt-3 flex gap-3" role="radiogroup">
          {(["NO", "YES"] as const).map((option) => {
            const active = value === option;
            return (
              <label
                key={option}
                className={`flex min-w-24 cursor-pointer items-center justify-center rounded-xl border-2 px-4 py-3 font-display text-base font-extrabold ${
                  active
                    ? option === "YES"
                      ? "border-[#1e7a3a] bg-[#1e7a3a] text-white"
                      : "border-[#b01e2e] bg-[#b01e2e] text-white"
                    : "border-[#c5d8e8] bg-white text-[#0d355f]"
                }`}
              >
                <input
                  type="radio"
                  className="sr-only"
                  name={question.id}
                  checked={active}
                  onChange={() => onChange(option)}
                />
                {option}
              </label>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function ScoreBadge({
  answered,
  total,
}: {
  answered: number | null;
  total: number;
}) {
  return (
    <div
      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 border-[#0d355f] bg-white text-center"
      aria-label={
        answered === null
          ? `Total questions ${total}`
          : `Answered ${answered} of ${total}`
      }
    >
      <span className="font-display text-lg font-bold leading-none text-[#0d355f]">
        {answered === null ? "—" : answered}
      </span>
      <span className="mt-0.5 block h-px w-8 bg-[#0d355f]" />
      <span className="font-display text-sm font-bold leading-none text-[#0d355f]">
        {total}
      </span>
    </div>
  );
}

function Field({
  labelEn,
  labelTe,
  value,
  onChange,
  className = "",
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
  required,
}: {
  labelEn: string;
  labelTe: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  type?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label className={`block text-sm font-medium text-[#0d355f] ${className}`}>
      {labelEn}
      {required ? <span className="text-[#b01e2e]"> *</span> : null}
      <span className="font-telugu ml-2 font-normal text-[#4a6a8a]">{labelTe}</span>
      <input
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border border-[#c5d8e8] bg-white px-3 py-2.5 text-base text-[#1a2a3a] outline-none focus:border-[#1e7a3a]"
      />
    </label>
  );
}
