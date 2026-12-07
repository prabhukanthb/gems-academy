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
  showTick,
}: {
  levelId: string;
  topicId: TopicId;
  showTick: boolean;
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
      {showTick ? <TickMark /> : <span className="w-6 shrink-0" aria-hidden />}
    </li>
  );
}

/** Sample Course Content (page marked 1 layout) with per-level ticks. */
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

  const tickSet =
    plan.mode === "all"
      ? null
      : new Set<TopicId>(plan.ticks);
  const opening = topics.filter((t) => t.group === "opening");
  const core = topics.filter((t) => t.group === "core" && !t.highlight);
  const handwriting = topics.find((t) => t.highlight);

  const isTicked = (id: TopicId) =>
    plan.mode === "all" ? false : tickSet!.has(id);

  return (
    <div>
      <div className="relative mb-4">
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
        {/* Page marker 1 for the Sample Course content sheet */}
        <span
          className="absolute -right-1 top-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#c01018] font-display text-sm font-extrabold text-white shadow"
          aria-label="Sample course page 1"
        >
          1
        </span>
      </div>

      <ul className="topic-list space-y-2">
        {opening.map((topic) => (
          <TopicRow
            key={topic.id}
            levelId={levelId}
            topicId={topic.id}
            showTick={isTicked(topic.id)}
          />
        ))}
      </ul>

      <div className="my-5 h-1 rounded-full bg-[#b01e2e]/40" />

      <ul className="topic-list space-y-2">
        {core.map((topic) => (
          <TopicRow
            key={topic.id}
            levelId={levelId}
            topicId={topic.id}
            showTick={isTicked(topic.id)}
          />
        ))}
      </ul>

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
