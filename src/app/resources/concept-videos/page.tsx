import { InfoPage } from "@/components/InfoPage";
import { ui } from "@/lib/content";

export const metadata = { title: "Concept Videos" };

/** Numbered 1–10 to match the on-screen badge in each clip. */
const conceptVideos = Array.from({ length: 10 }, (_, i) => {
  const n = i + 1;
  const pad = String(n).padStart(2, "0");
  return {
    n,
    src: `/concept-videos/concept-${pad}.mp4`,
    en: `Concept Video ${n}`,
    te: `కాన్సెప్ట్ వీడియో ${n}`,
  };
});

export default function ConceptVideosPage() {
  return (
    <InfoPage title={ui.conceptVideos} backHref="/learning" accent="#b01e2e">
      <p className="text-lg leading-relaxed">
        Pan India Iconic Teacher Awards — 2024. Concept videos in numbered
        sequence.
      </p>
      <p className="font-telugu leading-relaxed text-[#3a5a7a]">
        పాన్ ఇండియా ఐకానిక్ టీచర్ అవార్డ్స్ — 2024. కాన్సెప్ట్ వీడియోలు సంఖ్యా
        క్రమంలో.
      </p>

      <ol className="mt-6 space-y-6">
        {conceptVideos.map((v) => (
          <li
            key={v.n}
            className="overflow-hidden rounded-2xl border border-[#e0c878]/70 bg-[#fffdf6] shadow-sm"
          >
            <div className="flex items-center gap-3 border-b border-[#e0c878]/50 px-4 py-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#b01e2e] font-display text-sm font-extrabold text-white">
                {v.n}
              </span>
              <div>
                <p className="font-display text-base font-bold text-[#0d355f]">
                  {v.en}
                </p>
                <p className="font-telugu text-sm text-[#4a6a8a]">{v.te}</p>
              </div>
            </div>
            <video
              className="aspect-video w-full bg-black"
              controls
              preload="metadata"
              playsInline
              src={v.src}
            >
              Your browser does not support the video tag.
            </video>
          </li>
        ))}
      </ol>
    </InfoPage>
  );
}
