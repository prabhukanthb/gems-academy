import Link from "next/link";
import {
  topics,
  type LevelId,
  type SampleLessonPlan,
  type TopicId,
  ui,
} from "@/lib/content";

function TickMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0"
      aria-label="Included"
    >
      <path
        d="M4.5 12.5 L9.5 17.5 L19.5 5.5"
        fill="none"
        stroke="#111111"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TopicRow({
  levelId,
  topicId,
}: {
  levelId: string;
  topicId: TopicId;
}) {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic || topic.highlight) return null;

  return (
    <li className="flex items-start gap-2">
      <span className="mt-2 text-xs text-[#0d355f]" aria-hidden>
        ◆
      </span>
      <Link
        href={`/learning/${levelId}/${topic.id}`}
        className="min-w-0 flex-1 hover:underline"
      >
        <span className="font-display text-lg text-[#1a2a3a]">
          {topic.title.en}
        </span>
        <span className="font-telugu ml-2 text-sm text-[#4a6a8a]">
          {topic.title.te}
        </span>
      </Link>
      <TickMark />
    </li>
  );
}

/** Sample Course Content — only included (ticked) topics; no page number badge. */
export function SampleCourseList({
  levelId,
  plan,
}: {
  levelId: LevelId;
  plan: SampleLessonPlan;
}) {
  if (plan.mode === "on-request") {
    return (
      <div className="rounded-2xl border border-[#c5d8e8] bg-white/80 px-5 py-8 text-center shadow-sm">
        <p className="font-display text-2xl font-bold text-[#b01e2e]">
          On request
        </p>
        <p className="font-telugu mt-2 text-base text-[#4a6a8a]">
          అభ్యర్థన మేరకు
        </p>
        <p className="mt-3 text-sm text-[#1a2a3a]">
          Professional sample lessons are arranged on request.
        </p>
      </div>
    );
  }

  const includedIds: TopicId[] =
    plan.mode === "all"
      ? topics.filter((t) => !t.highlight).map((t) => t.id)
      : plan.ticks;

  const opening = topics.filter(
    (t) => t.group === "opening" && includedIds.includes(t.id),
  );
  const core = topics.filter(
    (t) => t.group === "core" && !t.highlight && includedIds.includes(t.id),
  );
  const handwriting = topics.find((t) => t.highlight);

  return (
    <div>
      <div className="mb-4">
        <h2 className="font-display text-xl font-semibold text-[#0d355f]">
          {ui.sampleContent.en}
        </h2>
        <p className="font-telugu text-sm text-[#3a5a7a]">
          {ui.sampleContent.te}
        </p>
        {plan.mode === "all" ? (
          <p className="mt-1 text-sm font-semibold text-[#1a2a3a]">
            All the following:
          </p>
        ) : null}
      </div>

      {opening.length > 0 ? (
        <ul className="topic-list space-y-2">
          {opening.map((topic) => (
            <TopicRow key={topic.id} levelId={levelId} topicId={topic.id} />
          ))}
        </ul>
      ) : null}

      {opening.length > 0 && core.length > 0 ? (
        <div className="my-5 h-1 rounded-full bg-[#b01e2e]/40" />
      ) : null}

      {core.length > 0 ? (
        <ul className="topic-list space-y-2">
          {core.map((topic) => (
            <TopicRow key={topic.id} levelId={levelId} topicId={topic.id} />
          ))}
        </ul>
      ) : null}

      {handwriting ? (
        <div className="mt-8 text-center">
          <Link
            href={`/learning/${levelId}/${handwriting.id}`}
            className="font-brand text-2xl font-bold text-[#0d355f] hover:underline"
          >
            <span>{handwriting.title.en}</span>
            <span className="font-telugu mt-1 block text-base text-[#4a6a8a]">
              {handwriting.title.te}
            </span>
          </Link>
        </div>
      ) : null}
    </div>
  );
}
