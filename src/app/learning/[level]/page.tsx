import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { GlossHex } from "@/components/GlossHex";
import { HexHoneycomb } from "@/components/HexHoneycomb";
import { NavFooter } from "@/components/NavFooter";
import { getLevel, levels, topics, ui } from "@/lib/content";

type Props = {
  params: Promise<{ level: string }>;
};

export async function generateStaticParams() {
  return levels.map((l) => ({ level: l.id }));
}

export async function generateMetadata({ params }: Props) {
  const { level: id } = await params;
  const level = getLevel(id);
  if (!level) return { title: "Level" };
  return { title: `${level.name.en} · Learning` };
}

export default async function LevelPage({ params }: Props) {
  const { level: id } = await params;
  const level = getLevel(id);
  if (!level) notFound();

  // Struck-off sample list removed — keep only highlighted Handwriting.
  const handwriting = topics.find((t) => t.highlight);

  return (
    <SiteShell wide>
      <div
        className="anim-enter rounded-2xl px-5 py-4 text-white shadow-lg"
        style={{ background: level.color }}
      >
        <p className="text-xs uppercase tracking-[0.2em] text-white/70">
          {ui.sampleContent.en}
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold">{level.name.en}</h1>
        <p className="font-telugu text-lg text-white/95">{level.name.te}</p>
        <p className="mt-2 text-sm text-white/85">{level.description.en}</p>
        <p className="font-telugu text-xs text-white/75">
          {level.description.te}
        </p>
      </div>

      {handwriting ? (
        <div className="anim-enter-delay-1 mt-8 text-center">
          <Link
            href={`/learning/${level.id}/${handwriting.id}`}
            className="font-brand text-2xl font-bold text-[#0d355f] hover:underline"
          >
            <span>{handwriting.title.en}</span>
            <span className="font-telugu mt-1 block text-base text-[#4a6a8a]">
              {handwriting.title.te}
            </span>
          </Link>
        </div>
      ) : null}

      <div className="anim-enter-delay-2 mt-10">
        <HexHoneycomb perRow={4}>
          <GlossHex
            href="/resources/track-record"
            variant="maroon"
            size="sm"
            titleEn={"OUR TRACK\nRECORD"}
            titleTe={ui.ourTrack.te}
            highlightAccent={false}
            className="hex-cell-fill"
          />
          <GlossHex
            href="/resources/concept-cards"
            variant="green"
            size="sm"
            titleEn={"CONCEPT\nCARDS"}
            titleTe={ui.conceptCards.te}
            highlightAccent={false}
            className="hex-cell-fill"
          />
          <GlossHex
            href="/resources/concept-videos"
            variant="red"
            size="sm"
            titleEn={"CONCEPT\nVIDEOS"}
            titleTe={ui.conceptVideos.te}
            highlightAccent={false}
            className="hex-cell-fill"
          />
          <GlossHex
            href="/resources/faqs"
            variant="purple"
            size="sm"
            titleEn={ui.faqs.en}
            titleTe={ui.faqs.te}
            highlightAccent={false}
            className="hex-cell-fill"
          />
          <GlossHex
            href="/resources/demo-videos"
            variant="gold"
            size="sm"
            titleEn={"DEMO\nVIDEOS"}
            titleTe={ui.demoVideos.te}
            highlightAccent={false}
            className="hex-cell-fill"
          />
          <GlossHex
            href="/resources/comments"
            variant="green"
            size="sm"
            titleEn={"YOUR\nCOMMENTS"}
            titleTe={ui.yourComments.te}
            highlightAccent={false}
            className="hex-cell-fill"
          />
          <GlossHex
            href="/resources/contact"
            variant="pink"
            size="sm"
            titleEn={"CONTACT\nUS"}
            titleTe={ui.contactUs.te}
            highlightAccent={false}
            className="hex-cell-fill"
          />
        </HexHoneycomb>
      </div>

      <NavFooter backHref="/learning" />
    </SiteShell>
  );
}
