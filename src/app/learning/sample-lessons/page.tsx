import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { NavFooter } from "@/components/NavFooter";
import { levels, ui } from "@/lib/content";

export const metadata = { title: "Sample Lessons" };

export default function SampleLessonsPage() {
  return (
    <SiteShell>
      <h1 className="anim-enter font-display text-3xl font-bold text-[#1a4f8a]">
        Sample Lessons
      </h1>
      <p className="font-telugu anim-enter text-lg text-[#3a5a7a]">
        {ui.sampleLessons.te}
      </p>
      <p className="anim-enter-delay-1 mt-3 max-w-xl text-[#1a2a3a]">
        Open any level to preview handwriting practice and classroom demos for
        that group of learners.
      </p>
      <p className="font-telugu text-sm text-[#4a6a8a]">
        ఆ స్థాయి నేర్చుకునేవారి కోసం చేతిరాత అభ్యాసం మరియు తరగతి డెమోలను చూడండి.
      </p>

      <ul className="anim-enter-delay-2 mt-8 space-y-3">
        {levels.map((level) => (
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
            </Link>
          </li>
        ))}
      </ul>

      <div className="anim-enter-delay-3 mt-8">
        <Link
          href="/resources/demo-videos"
          className="inline-flex rounded-full border border-[#f0b020]/70 bg-gradient-to-br from-[#fff8d0] to-[#f0b020]/40 px-5 py-2.5 font-display text-sm font-bold text-[#5a2808] shadow-sm transition-transform hover:-translate-y-0.5"
        >
          {ui.demoVideos.en}
        </Link>
      </div>

      <NavFooter backHref="/learning" />
    </SiteShell>
  );
}
