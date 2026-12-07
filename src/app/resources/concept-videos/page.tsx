import { InfoPage } from "@/components/InfoPage";
import { ui } from "@/lib/content";

export const metadata = { title: "Concept Videos" };

const youtubeLives = [
  {
    id: "HMva5BVg0nM",
    en: "Spoken English Special Live Show",
    te: "ఇంగ్లీష్ ఎవరి కోసం..? స్పోకెన్ ఇంగ్లీష్ మీద స్పెషల్ LIVE SHOW",
  },
  {
    id: "IHdQS8B0rmU",
    en: "Amma Magic — James Academy · Kiron Satyamurthy Live",
    te: "అమ్మ మ్యాజిక్….జేమ్స్ అకాడమీ కీరోన్ సత్యమూర్తి LIVE",
  },
  {
    id: "sQEw6mIAQNY",
    en: "Easy Grip on English — GEMS Kiron Live Show",
    te: "ఆంగ్లభాష పై సులువుగా పట్టుసాధించడం ఎలా GEMS Kiron….LIVE SHOW",
  },
  {
    id: "2OM0FTJlJEk",
    en: "Children’s Day Special for Parents — Keratam News Live",
    te: "తల్లిదండ్రుల కోసం నిర్వహించే బాలల దినోత్సవ ప్రత్యేక కార్యక్రమం…KERATAM NEWS LIVE",
  },
];

/** Local award-speech clips numbered 1–10. */
const localClips = Array.from({ length: 10 }, (_, i) => {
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
        Watch concept videos here in this browser — YouTube live shows and
        award speech clips.
      </p>
      <p className="font-telugu leading-relaxed text-[#3a5a7a]">
        కాన్సెప్ట్ వీడియోలను ఇక్కడే ఈ బ్రౌజర్‌లో చూడండి — YouTube లైవ్ షోలు మరియు
        అవార్డు ప్రసంగ క్లిప్‌లు.
      </p>

      <h2 className="mt-8 font-display text-xl font-bold text-[#0d355f]">
        YouTube Live Shows
      </h2>
      <p className="font-telugu text-sm text-[#4a6a8a]">యూట్యూబ్ లైవ్ షోలు</p>

      <ol className="mt-4 space-y-6">
        {youtubeLives.map((v, i) => (
          <li
            key={v.id}
            className="overflow-hidden rounded-2xl border border-[#e0c878]/70 bg-[#fffdf6] shadow-sm"
          >
            <div className="flex items-center gap-3 border-b border-[#e0c878]/50 px-4 py-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#b01e2e] font-display text-sm font-extrabold text-white">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-[#0d355f]">
                  {v.en}
                </p>
                <p className="font-telugu text-sm text-[#4a6a8a]">{v.te}</p>
              </div>
            </div>
            <div className="relative aspect-video w-full bg-black">
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube.com/embed/${v.id}?rel=0`}
                title={v.en}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </li>
        ))}
      </ol>

      <h2 className="mt-10 font-display text-xl font-bold text-[#0d355f]">
        Award Speech Clips
      </h2>
      <p className="font-telugu text-sm text-[#4a6a8a]">
        పాన్ ఇండియా ఐకానిక్ టీచర్ అవార్డ్స్ — 2024
      </p>

      <ol className="mt-4 space-y-6">
        {localClips.map((v) => (
          <li
            key={v.n}
            className="overflow-hidden rounded-2xl border border-[#e0c878]/70 bg-[#fffdf6] shadow-sm"
          >
            <div className="flex items-center gap-3 border-b border-[#e0c878]/50 px-4 py-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d355f] font-display text-sm font-extrabold text-white">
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
