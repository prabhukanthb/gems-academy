"use client";

import { useRouter } from "next/navigation";
import {
  useState,
  type FormEvent,
  type HTMLAttributes,
} from "react";
import {
  BASELINE_TOTAL,
  baselinePrompts,
  createSubmissionId,
  saveSubmission,
  type BaselineStudent,
} from "@/lib/baselineTest";

type Step = "register" | "test";

const emptyStudent: BaselineStudent = {
  name: "",
  className: "",
  school: "",
  phone: "",
  parentName: "",
};

export function BaselineTestFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("register");
  const [student, setStudent] = useState<BaselineStudent>(emptyStudent);
  const [answers, setAnswers] = useState<string[]>(() =>
    baselinePrompts.map(() => ""),
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateStudent<K extends keyof BaselineStudent>(
    key: K,
    value: BaselineStudent[K],
  ) {
    setStudent((prev) => ({ ...prev, [key]: value }));
  }

  function onRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const name = student.name.trim();
    const className = student.className.trim();
    const school = student.school.trim();
    const phone = student.phone.trim();
    const parentName = student.parentName.trim();

    if (!name || !className || !school || !phone || !parentName) {
      setError(
        "Please fill every field before starting the test. / పరీక్ష ప్రారంభించే ముందు అన్ని ఫీల్డ్‌లు నింపండి.",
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

    setStudent({ name, className, school, phone, parentName });
    setStep("test");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function onSubmitTest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const cleaned = answers.map((text) => text.trim());
    const answeredCount = cleaned.filter(Boolean).length;
    if (answeredCount === 0) {
      setError(
        "Write at least one corrected sentence, then submit. / కనీసం ఒక సరైన వాక్యం రాసి సమర్పించండి.",
      );
      setSaving(false);
      return;
    }

    const id = createSubmissionId();
    const submission = {
      id,
      createdAt: new Date().toISOString(),
      student,
      answers: baselinePrompts.map((prompt, index) => ({
        prompt,
        response: cleaned[index] ?? "",
      })),
      answeredCount,
      total: BASELINE_TOTAL,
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
            <ScoreBadge answered={null} />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field
              labelEn="Name"
              labelTe="పేరు"
              value={student.name}
              onChange={(v) => updateStudent("name", v)}
              className="sm:col-span-1"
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
              className="sm:col-span-1"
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
            <p className="mt-4 rounded-lg bg-[#b01e2e]/10 px-3 py-2 text-sm text-[#b01e2e]" role="alert">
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

  return (
    <form className="anim-enter mt-6 space-y-5" onSubmit={onSubmitTest} noValidate>
      <div className="rounded-2xl border border-[#c5d8e8] bg-white/80 p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#1a4f8a]">
              Step 2 · దశ 2
            </p>
            <h2 className="font-display mt-1 text-xl font-bold text-[#0d355f]">
              Correct each sentence
            </h2>
            <p className="font-telugu text-sm text-[#4a6a8a]">
              ప్రతి వాక్యాన్ని సరిగ్గా రాయండి
            </p>
            <p className="mt-2 text-sm text-[#3a5a7a]">
              {student.name} · Class {student.className} · {student.school}
            </p>
          </div>
          <ScoreBadge answered={answers.filter((a) => a.trim()).length} />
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

      <ol className="space-y-4">
        {baselinePrompts.map((prompt, index) => (
          <li
            key={index}
            className="rounded-2xl border border-[#c5d8e8] bg-white/75 p-4 shadow-sm"
          >
            <p className="font-display text-sm font-bold text-[#8f6a1c]">
              {index + 1}.
            </p>
            <p className="mt-1 text-base font-semibold leading-snug text-[#0d355f]">
              {prompt}
            </p>
            <label className="mt-3 block text-sm text-[#4a6a8a]">
              Your correct English · మీ సరైన ఇంగ్లీష్
              <input
                value={answers[index]}
                onChange={(e) => {
                  const next = [...answers];
                  next[index] = e.target.value;
                  setAnswers(next);
                }}
                className="mt-1 w-full rounded-xl border border-[#c5d8e8] bg-[#fffdf6] px-3 py-2.5 text-base text-[#1a2a3a] outline-none focus:border-[#1e7a3a]"
                placeholder="Write the corrected sentence here…"
                autoComplete="off"
              />
            </label>
          </li>
        ))}
      </ol>

      {error ? (
        <p className="rounded-lg bg-[#b01e2e]/10 px-3 py-2 text-sm text-[#b01e2e]" role="alert">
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

function ScoreBadge({ answered }: { answered: number | null }) {
  return (
    <div
      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 border-[#0d355f] bg-white text-center"
      aria-label={
        answered === null
          ? `Total marks ${BASELINE_TOTAL}`
          : `Answered ${answered} of ${BASELINE_TOTAL}`
      }
    >
      <span className="font-display text-lg font-bold leading-none text-[#0d355f]">
        {answered === null ? "—" : answered}
      </span>
      <span className="mt-0.5 block h-px w-8 bg-[#0d355f]" />
      <span className="font-display text-sm font-bold leading-none text-[#0d355f]">
        {BASELINE_TOTAL}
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
