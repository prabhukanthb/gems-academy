import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { NavFooter } from "@/components/NavFooter";
import { sampleLessonLevels, ui } from "@/lib/content";

export const metadata = { title: "Sample Lessons" };

export default function SampleLessonsPage() {
  return (
    <SiteShell>
      <div className="relative anim-enter">
        <h1 className="font-display text-3xl font-bold text-[#1a4f8a]">
          Sample Lessons
        </h1>
        <p className="font-telugu text-lg text-[#3a5a7a]">
          {ui.sampleLessons.te}
        </p>
        <span
          className="absolute right-0 top-0 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#c01018] font-display text-base font-extrabold text-white shadow"
          aria-label="Sample course page 1"
        >
          1
        </span>
      </div>
      <p className="anim-enter-delay-1 mt-3 max-w-xl text-[#1a2a3a]">
        Choose a level to open Sample Course Content. Tick-marked topics are
        included for that level.
      </p>
      <p className="font-telugu text-sm text-[#4a6a8a]">
        స్థాయిని ఎంచుకుని నమూనా కోర్సు విషయాలు చూడండి. టిక్ గుర్తు ఉన్న అంశాలు ఆ
        స్థాయికి చేర్చబడ్డాయి.
      </p>

      <ul className="anim-enter-delay-2 mt-8 space-y-3">
        {sampleLessonLevels.map((level) => (
          <li key={level.id}>
            <Link
              href={`/learning/${level.id}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#c5d8e8] bg-white/90 px-4 py-3 shadow-sm transition-transform hover:-translate-y-0.5"
              style={{ borderLeftWidth: 6, borderLeftColor: level.color }}
            >
              <span>
                <span className="font-display font-semibold text-[#0d355f]">
                  {level.name.en}
                </span>
                <span className="font-telugu ml-2 text-sm text-[#4a6a8a]">
                  {level.name.te}
                </span>
              </span>
              {level.id === "professional" ? (
                <span className="shrink-0 rounded-full bg-[#b01e2e]/10 px-2.5 py-1 text-xs font-bold text-[#b01e2e]">
                  On request
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>

      <NavFooter backHref="/learning" />
    </SiteShell>
  );
}
