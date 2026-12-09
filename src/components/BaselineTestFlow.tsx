"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type HTMLAttributes,
} from "react";
import {
  baselineLevels,
  dualParts,
  emptyAnswers,
  formatResponse,
  getLevelMeta,
  getQuestions,
  isAnswered,
  joinDual,
  type BaselineLevelId,
  type BaselineQuestion,
  type LearnerProfile,
  type SubmissionSummary,
} from "@/lib/baselineTest";

type Step = "login" | "pin" | "details" | "hub" | "test";
type PinMode = "login" | "register";

const PHONE_KEY = "gems-baseline-phone";

export function BaselineTestFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("login");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [pinMode, setPinMode] = useState<PinMode>("login");
  const [profile, setProfile] = useState<LearnerProfile | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([]);
  const [name, setName] = useState("");
  const [className, setClassName] = useState("");
  const [school, setSchool] = useState("");
  const [parentName, setParentName] = useState("");
  const [level, setLevel] = useState<BaselineLevelId | "">("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [booting, setBooting] = useState(true);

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

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/baseline/profile", {
          credentials: "same-origin",
        });
        if (!res.ok) {
          window.localStorage.removeItem(PHONE_KEY);
          return;
        }
        const data = (await res.json()) as {
          profile: LearnerProfile;
          submissions: SubmissionSummary[];
        };
        setPhone(data.profile.phone);
        setProfile(data.profile);
        setSubmissions(data.submissions);
        setName(data.profile.name);
        setClassName(data.profile.className);
        setSchool(data.profile.school);
        setParentName(data.profile.parentName);
        window.localStorage.setItem(PHONE_KEY, data.profile.phone);
        setStep(data.profile.profileComplete ? "hub" : "details");
      } catch {
        window.localStorage.removeItem(PHONE_KEY);
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  async function applyAuthedProfile(next: LearnerProfile) {
    window.localStorage.setItem(PHONE_KEY, next.phone);
    setPhone(next.phone);
    setProfile(next);
    setName(next.name);
    setClassName(next.className);
    setSchool(next.school);
    setParentName(next.parentName);
    setPin("");
    setPinConfirm("");
    if (next.profileComplete) {
      const full = await fetch("/api/baseline/profile", {
        credentials: "same-origin",
      });
      if (full.ok) {
        const body = (await full.json()) as {
          submissions: SubmissionSummary[];
        };
        setSubmissions(body.submissions);
      }
      setStep("hub");
    } else {
      setStep("details");
    }
  }

  async function onLookupPhone(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/baseline/lookup", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = (await res.json()) as {
        error?: string;
        exists?: boolean;
      };
      if (!res.ok) {
        setError(data.error || "Could not check this number.");
        return;
      }
      setPinMode(data.exists ? "login" : "register");
      setPin("");
      setPinConfirm("");
      setStep("pin");
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onSubmitPin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (pinMode !== "login" && pin !== pinConfirm) {
      setError("PIN and confirm PIN must match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/baseline/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          pin,
          mode: pinMode,
          inviteCode: pinMode === "register" ? inviteCode : undefined,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        profile?: LearnerProfile;
      };
      if (!res.ok || !data.profile) {
        setError(data.error || "Could not sign in.");
        return;
      }
      await applyAuthedProfile(data.profile);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onSaveDetails(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/baseline/profile", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          className,
          school,
          parentName,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        profile?: LearnerProfile;
      };
      if (!res.ok || !data.profile) {
        setError(data.error || "Could not save details.");
        return;
      }
      if (!data.profile.profileComplete) {
        setError("Please fill every student detail field.");
        return;
      }
      setProfile(data.profile);
      const full = await fetch("/api/baseline/profile", {
        credentials: "same-origin",
      });
      if (full.ok) {
        const body = (await full.json()) as {
          submissions: SubmissionSummary[];
        };
        setSubmissions(body.submissions);
      }
      setStep("hub");
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function startTest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!profile?.profileComplete) {
      setError("Complete your student details before taking a test.");
      setStep("details");
      return;
    }
    if (!level) {
      setError("Choose Beginner, Elementary, or Standard.");
      return;
    }
    setAnswers(emptyAnswers(level));
    setStep("test");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmitTest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!level || !profile?.profileComplete) {
      setError("Complete your student details before taking a test.");
      setStep("details");
      return;
    }
    setBusy(true);
    try {
      const payload = questions.map((question) => ({
        questionId: question.id,
        number: question.number,
        section: question.section,
        prompt: question.prompt,
        response: formatResponse(question, answers[question.id] ?? ""),
      }));
      const res = await fetch("/api/baseline/submit", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level,
          answers: payload,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        submission?: { id: string };
      };
      if (!res.ok || !data.submission) {
        setError(data.error || "Could not save the test.");
        return;
      }
      router.push(
        `/learning/baseline/result?id=${encodeURIComponent(data.submission.id)}`,
      );
    } catch {
      setError("Network error while saving. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      await fetch("/api/baseline/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch {
      // ignore
    }
    window.localStorage.removeItem(PHONE_KEY);
    setPhone("");
    setPin("");
    setPinConfirm("");
    setInviteCode("");
    setPinMode("login");
    setProfile(null);
    setSubmissions([]);
    setName("");
    setClassName("");
    setSchool("");
    setParentName("");
    setLevel("");
    setAnswers({});
    setStep("login");
  }

  if (booting) {
    return (
      <p className="mt-8 text-[#4a6a8a]" role="status">
        Loading… · లోడ్ అవుతోంది…
      </p>
    );
  }

  if (step === "login") {
    return (
      <form
        className="anim-enter mt-8 space-y-4"
        onSubmit={onLookupPhone}
        noValidate
      >
        <div className="rounded-2xl border border-[#e0c878]/70 bg-[#fffdf6] p-5 shadow-sm sm:p-6">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#8f6a1c]">
            Login · లాగిన్
          </p>
          <h2 className="font-display mt-1 text-xl font-bold text-[#0d355f]">
            Mobile number
          </h2>
          <p className="font-telugu text-sm text-[#4a6a8a]">మొబైల్ నంబర్</p>
          <p className="mt-2 text-sm text-[#3a5a7a]">
            Enter your mobile number. New learners create a PIN; returning
            learners enter their PIN to open saved results.
          </p>
          <Field
            labelEn="Mobile number"
            labelTe="మొబైల్ నంబర్"
            value={phone}
            onChange={setPhone}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="10-digit mobile number"
            required
            className="mt-4"
          />
          {error ? <ErrorBox message={error} /> : null}
          <button
            type="submit"
            disabled={busy}
            className="mt-6 w-full rounded-full bg-[#1a4f8a] px-6 py-3 font-display text-base font-extrabold tracking-wide text-white shadow-md disabled:opacity-70 sm:w-auto"
          >
            {busy ? "Please wait… · వేచి ఉండండి…" : "Continue · కొనసాగించండి"}
          </button>
        </div>
      </form>
    );
  }

  if (step === "pin") {
    const creating = pinMode !== "login";
    return (
      <form
        className="anim-enter mt-8 space-y-4"
        onSubmit={onSubmitPin}
        noValidate
      >
        <div className="rounded-2xl border border-[#e0c878]/70 bg-[#fffdf6] p-5 shadow-sm sm:p-6">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#8f6a1c]">
            Security · భద్రత
          </p>
          <h2 className="font-display mt-1 text-xl font-bold text-[#0d355f]">
            {creating ? "Create a PIN" : "Enter your PIN"}
          </h2>
          <p className="font-telugu text-sm text-[#4a6a8a]">
            {creating ? "PIN సృష్టించండి" : "మీ PIN ఇవ్వండి"}
          </p>
          <p className="mt-2 text-sm text-[#3a5a7a]">Mobile · {phone}</p>
          <Field
            labelEn="PIN"
            labelTe="PIN"
            value={pin}
            onChange={setPin}
            type="password"
            inputMode="numeric"
            autoComplete={creating ? "new-password" : "current-password"}
            placeholder="6 digits"
            required
            className="mt-4"
          />
          {creating ? (
            <>
              <Field
                labelEn="Confirm PIN"
                labelTe="PIN నిర్ధారించండి"
                value={pinConfirm}
                onChange={setPinConfirm}
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                placeholder="Re-enter 6-digit PIN"
                required
                className="mt-4"
              />
              <Field
                labelEn="Academy invite code"
                labelTe="అకాడమీ ఇన్వైట్ కోడ్"
                value={inviteCode}
                onChange={setInviteCode}
                type="text"
                autoComplete="off"
                placeholder="Code from GEMS"
                required
                className="mt-4"
              />
              <p className="mt-2 text-xs text-[#4a6a8a]">
                New learners need the invite code from GEMS before registering
                this mobile number.
              </p>
            </>
          ) : null}
          {error ? <ErrorBox message={error} /> : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-[#1a4f8a] px-6 py-3 font-display text-base font-extrabold tracking-wide text-white shadow-md disabled:opacity-70"
            >
              {busy
                ? "Please wait… · వేచి ఉండండి…"
                : creating
                  ? "Save PIN & continue · PIN సేవ్ చేయండి"
                  : "Sign in · సైన్ ఇన్"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("login");
                setError("");
                setPin("");
                setPinConfirm("");
              }}
              className="rounded-full border border-[#1a4f8a]/30 bg-white px-5 py-3 text-sm font-semibold text-[#1a4f8a]"
            >
              Change number
            </button>
          </div>
        </div>
      </form>
    );
  }

  if (step === "details") {
    return (
      <form
        className="anim-enter mt-8 space-y-4"
        onSubmit={onSaveDetails}
        noValidate
      >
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
              <p className="mt-2 text-sm text-[#3a5a7a]">Mobile · {phone}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field
              labelEn="Name"
              labelTe="పేరు"
              value={name}
              onChange={setName}
              autoComplete="name"
              required
            />
            <Field
              labelEn="Class"
              labelTe="తరగతి"
              value={className}
              onChange={setClassName}
              placeholder="e.g. 7th / Intermediate"
              required
            />
            <Field
              labelEn="School"
              labelTe="పాఠశాల"
              value={school}
              onChange={setSchool}
              required
            />
            <Field
              labelEn="Father / Mother Name"
              labelTe="తండ్రి / తల్లి పేరు"
              value={parentName}
              onChange={setParentName}
              className="sm:col-span-2"
              required
            />
          </div>

          {error ? <ErrorBox message={error} /> : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-[#1e7a3a] px-6 py-3 font-display text-base font-extrabold tracking-wide text-white shadow-md disabled:opacity-70"
            >
              {busy
                ? "Saving… · సేవ్ అవుతోంది…"
                : "Save details · వివరాలు సేవ్ చేయండి"}
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-[#1a4f8a]/30 bg-white px-5 py-3 text-sm font-semibold text-[#1a4f8a]"
            >
              Use another number
            </button>
          </div>
        </div>
      </form>
    );
  }

  if (step === "hub" && profile) {
    return (
      <div className="anim-enter mt-8 space-y-5">
        <div className="rounded-2xl border border-[#c5d8e8] bg-white/80 p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#1a4f8a]">
                Ready · సిద్ధం
              </p>
              <h2 className="font-display mt-1 text-xl font-bold text-[#0d355f]">
                {profile.name}
              </h2>
              <p className="mt-1 text-sm text-[#3a5a7a]">
                Class {profile.className} · {profile.school}
              </p>
              <p className="text-sm text-[#4a6a8a]">Mobile · {profile.phone}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setStep("details");
                  setError("");
                }}
                className="rounded-full border border-[#1a4f8a]/30 bg-white px-4 py-2 text-sm font-semibold text-[#1a4f8a]"
              >
                Edit details
              </button>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-[#b01e2e]/30 bg-white px-4 py-2 text-sm font-semibold text-[#b01e2e]"
              >
                Log out
              </button>
            </div>
          </div>
        </div>

        <form
          className="rounded-2xl border border-[#e0c878]/70 bg-[#fffdf6] p-5 shadow-sm"
          onSubmit={startTest}
          noValidate
        >
          <h3 className="font-display text-lg font-bold text-[#0d355f]">
            Take a baseline test
          </h3>
          <p className="font-telugu text-sm text-[#4a6a8a]">
            ఏ స్థాయి పరీక్షైనా ఎంచుకోండి
          </p>
          <label className="mt-4 block text-sm font-medium text-[#0d355f]">
            Level <span className="text-[#b01e2e]">*</span>
            <span className="font-telugu ml-2 font-normal text-[#4a6a8a]">
              స్థాయి
            </span>
            <select
              value={level}
              onChange={(e) =>
                setLevel(e.target.value as BaselineLevelId | "")
              }
              required
              className="mt-1 w-full rounded-xl border border-[#c5d8e8] bg-white px-3 py-2.5 text-base text-[#1a2a3a] outline-none focus:border-[#1e7a3a]"
            >
              <option value="">Select level…</option>
              {baselineLevels.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.labelEn} — {item.titleEn}
                </option>
              ))}
            </select>
          </label>
          {error ? <ErrorBox message={error} /> : null}
          <button
            type="submit"
            className="mt-5 rounded-full bg-[#1a4f8a] px-6 py-3 font-display text-base font-extrabold tracking-wide text-white shadow-md"
          >
            Start test · పరీక్ష ప్రారంభించండి
          </button>
        </form>

        <section className="rounded-2xl border border-[#c5d8e8] bg-white/80 p-5 shadow-sm">
          <h3 className="font-display text-lg font-bold text-[#0d355f]">
            Saved results
          </h3>
          <p className="font-telugu text-sm text-[#4a6a8a]">సేవ్ చేసిన ఫలితాలు</p>
          {submissions.length === 0 ? (
            <p className="mt-3 text-sm text-[#4a6a8a]">
              No tests saved yet. Take a test to preview results here anytime.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {submissions.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/learning/baseline/result?id=${encodeURIComponent(item.id)}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c5d8e8] bg-[#fffdf6] px-4 py-3 transition-transform hover:-translate-y-0.5"
                  >
                    <span>
                      <span className="font-display font-semibold text-[#0d355f]">
                        {item.levelLabel}
                      </span>
                      <span className="ml-2 text-sm text-[#4a6a8a]">
                        {item.answeredCount}/{item.total}
                      </span>
                    </span>
                    <span className="text-xs text-[#6a8098]">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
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
              Test · {meta.labelEn}
            </p>
            <h2 className="font-display mt-1 text-xl font-bold text-[#0d355f]">
              {level === "beginner"
                ? "Correct each sentence"
                : level === "elementary"
                  ? "Learner’s Initial Status"
                  : "Learner’s Details"}
            </h2>
            <p className="mt-2 text-sm text-[#3a5a7a]">
              {profile?.name} · Class {profile?.className} · {profile?.school}
            </p>
          </div>
          <ScoreBadge answered={answeredCount} total={total} />
        </div>
        <button
          type="button"
          onClick={() => {
            setStep("hub");
            setError("");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="mt-3 text-sm font-semibold text-[#1a4f8a] underline-offset-2 hover:underline"
        >
          ← Back to tests · వెనుకకు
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
                onChange={(value) =>
                  setAnswers((prev) => ({ ...prev, [question.id]: value }))
                }
                beginner={level === "beginner"}
              />
            </div>
          );
        })}
      </div>

      {error ? <ErrorBox message={error} /> : null}

      <div className="sticky bottom-3 z-20 rounded-2xl border border-[#1a4f8a]/20 bg-white/95 p-3 shadow-lg backdrop-blur-sm sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none sm:backdrop-blur-none">
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-[#1e7a3a] px-6 py-3.5 font-display text-base font-extrabold tracking-wide text-white shadow-md disabled:cursor-wait disabled:opacity-70 sm:w-auto"
        >
          {busy
            ? "Saving… · సేవ్ అవుతోంది…"
            : "Save & preview result · సేవ్ చేసి ఫలితం చూడండి"}
        </button>
      </div>
    </form>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <p
      className="mt-4 rounded-lg bg-[#b01e2e]/10 px-3 py-2 text-sm text-[#b01e2e]"
      role="alert"
    >
      {message}
    </p>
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
