"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { StoredSubmission } from "@/lib/baselineTest";

const ACADEMY_WHATSAPP = "919494447457";
const PHONE_KEY = "gems-baseline-phone";

export function BaselineResultView() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const phoneParam = searchParams.get("phone") ?? "";
  const [submission, setSubmission] = useState<StoredSubmission | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const phone =
      phoneParam ||
      (typeof window !== "undefined"
        ? window.localStorage.getItem(PHONE_KEY) ?? ""
        : "");
    if (!id || !phone) {
      setReady(true);
      setError("Missing result id or mobile number.");
      return;
    }
    void (async () => {
      try {
        const res = await fetch(
          `/api/baseline/result?id=${encodeURIComponent(id)}&phone=${encodeURIComponent(phone)}`,
        );
        const data = (await res.json()) as {
          error?: string;
          submission?: StoredSubmission;
        };
        if (!res.ok || !data.submission) {
          setError(data.error || "Result not found");
          setSubmission(null);
        } else {
          setSubmission(data.submission);
          window.localStorage.setItem(PHONE_KEY, data.submission.phone);
        }
      } catch {
        setError("Could not load result.");
      } finally {
        setReady(true);
      }
    })();
  }, [id, phoneParam]);

  if (!ready) {
    return (
      <p className="mt-8 text-[#4a6a8a]" role="status">
        Loading saved result… · సేవ్ చేసిన ఫలితం లోడ్ అవుతోంది…
      </p>
    );
  }

  if (!submission) {
    return (
      <div className="mt-8 rounded-2xl border border-[#b01e2e]/25 bg-[#b01e2e]/5 p-5">
        <h2 className="font-display text-xl font-bold text-[#b01e2e]">
          Result not found
        </h2>
        <p className="font-telugu mt-1 text-[#4a6a8a]">ఫలితం కనబడలేదు</p>
        <p className="mt-3 text-sm text-[#1a2a3a]">
          {error ||
            "Log in with the same mobile number used when you saved this test."}
        </p>
        <Link
          href="/learning/baseline"
          className="mt-5 inline-flex rounded-full bg-[#1a4f8a] px-5 py-2.5 font-display text-sm font-bold text-white"
        >
          Login · లాగిన్
        </Link>
      </div>
    );
  }

  const {
    student,
    answers,
    answeredCount,
    total,
    createdAt,
    levelLabel,
    level,
  } = submission;
  const when = new Date(createdAt).toLocaleString();
  const title =
    level === "elementary"
      ? "LEARNER’S INITIAL STATUS · RESULT"
      : level === "standard"
        ? "BASE LINE TEST FOR STANDARD · RESULT"
        : "BASE LINE TEST · RESULT";

  function shareWhatsApp() {
    const lines = [
      `GEMS Academy — ${levelLabel} Baseline result`,
      "",
      `Level: ${levelLabel}`,
      `Name: ${student.name}`,
      `Class: ${student.className}`,
      `School: ${student.school}`,
      `Phone: ${student.phone}`,
      `Father/Mother: ${student.parentName}`,
      `Answered: ${answeredCount}/${total}`,
      `Date: ${when}`,
      "",
      ...answers.map((item) => {
        const reply = item.response || "(blank)";
        const section = item.section ? ` [${item.section}]` : "";
        return `${item.number}.${section} ${item.prompt}\n→ ${reply}`;
      }),
    ];
    const url = `https://wa.me/${ACADEMY_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  let lastSection = "";

  return (
    <div className="anim-enter mt-6 space-y-5">
      <div className="print-sheet rounded-2xl border border-[#e0c878]/70 bg-[#fffdf6] p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-center font-brand text-3xl text-[#0d355f] sm:text-left">
              GEMS Academy
            </p>
            <div className="mt-2 inline-flex rounded-lg border-2 border-[#0d355f] px-3 py-1 font-display text-sm font-extrabold tracking-wide text-[#0d355f]">
              {title}
            </div>
            <p className="mt-2 text-sm font-semibold text-[#1a4f8a]">
              Level · స్థాయి: {levelLabel}
            </p>
            <p className="mt-1 text-sm text-[#4a6a8a]">Saved {when}</p>
          </div>
          <div
            className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-[#0d355f] bg-white"
            aria-label={`Answered ${answeredCount} of ${total}`}
          >
            <span className="font-display text-2xl font-bold leading-none text-[#0d355f]">
              {answeredCount}
            </span>
            <span className="my-1 block h-px w-10 bg-[#0d355f]" />
            <span className="font-display text-base font-bold leading-none text-[#0d355f]">
              {total}
            </span>
          </div>
        </div>

        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
          <Detail label="Name" value={student.name} />
          <Detail label="Class" value={student.className} />
          <Detail label="School" value={student.school} />
          <Detail label="Phone" value={student.phone} />
          <Detail
            label="Father / Mother Name"
            value={student.parentName}
            className="sm:col-span-2"
          />
        </dl>
      </div>

      <div className="space-y-3">
        {answers.map((item) => {
          const showSection =
            Boolean(item.section) && item.section !== lastSection;
          if (item.section) lastSection = item.section ?? "";
          return (
            <div key={item.questionId ?? item.number}>
              {showSection ? (
                <h3 className="mb-2 font-display text-sm font-extrabold uppercase tracking-[0.18em] text-[#8f6a1c]">
                  {item.section}
                </h3>
              ) : null}
              <div className="rounded-2xl border border-[#c5d8e8] bg-white/80 p-4 shadow-sm">
                <p className="font-display text-sm font-bold text-[#8f6a1c]">
                  {item.number}.
                </p>
                <p className="mt-1 font-semibold text-[#0d355f]">{item.prompt}</p>
                <p className="mt-2 whitespace-pre-line border-t border-dashed border-[#c5d8e8] pt-2 text-[#1a2a3a]">
                  {item.response ? (
                    item.response
                  ) : (
                    <span className="italic text-[#6a8098]">No answer</span>
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-full border border-[#1a4f8a]/40 bg-white px-5 py-2.5 font-display text-sm font-bold text-[#1a4f8a]"
        >
          Print / save PDF
        </button>
        <button
          type="button"
          onClick={shareWhatsApp}
          className="rounded-full bg-[#1e7a3a] px-5 py-2.5 font-display text-sm font-extrabold text-white"
        >
          Send to GEMS on WhatsApp
        </button>
        <Link
          href="/learning/baseline"
          className="rounded-full bg-[#1a4f8a] px-5 py-2.5 font-display text-sm font-bold text-white"
        >
          Back to my tests
        </Link>
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="font-medium text-[#4a6a8a]">{label}</dt>
      <dd className="font-display text-base font-semibold text-[#0d355f]">
        {value}
      </dd>
    </div>
  );
}
