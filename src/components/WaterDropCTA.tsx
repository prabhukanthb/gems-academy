import Link from "next/link";

/** Glossy water-drop CTA with upward arrow (homepage reference style). */
export function WaterDropCTA({
  href,
  en,
  te,
}: {
  href: string;
  en: string;
  te: string;
}) {
  return (
    <Link
      href={href}
      aria-label={`${en} · ${te}`}
      className="water-drop group relative mx-auto flex h-[14.5rem] w-[11rem] items-center justify-center transition-transform duration-300 hover:-translate-y-1.5 hover:scale-[1.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7ec8f0] sm:h-[16rem] sm:w-[12rem]"
    >
      <svg
        viewBox="0 0 160 200"
        className="absolute inset-0 h-full w-full drop-shadow-[0_14px_28px_rgba(40,90,140,0.35)] transition-[filter] duration-300 group-hover:drop-shadow-[0_16px_32px_rgba(20,60,100,0.45)]"
        aria-hidden
      >
        <defs>
          <linearGradient id="wd-body" x1="0.3" y1="0" x2="0.75" y2="1">
            <stop offset="0%" stopColor="#f4fbff" />
            <stop offset="22%" stopColor="#c8e8f8" />
            <stop offset="55%" stopColor="#7ec4e8" />
            <stop offset="82%" stopColor="#3a8ec8" />
            <stop offset="100%" stopColor="#1a5a90" />
          </linearGradient>
          <radialGradient id="wd-shine" cx="35%" cy="32%" r="42%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="40%" stopColor="rgba(255,255,255,0.35)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <radialGradient id="wd-core" cx="55%" cy="58%" r="48%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
            <stop offset="55%" stopColor="rgba(180,220,245,0.15)" />
            <stop offset="100%" stopColor="rgba(20,80,130,0.25)" />
          </radialGradient>
          <filter id="wd-soft" x="-20%" y="-15%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="b" />
            <feOffset dy="2" result="o" />
            <feComponentTransfer in="o" result="s">
              <feFuncA type="linear" slope="0.28" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="s" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path
          d="M80 8
             C80 8 28 78 28 128
             C28 162 50 188 80 188
             C110 188 132 162 132 128
             C132 78 80 8 80 8 Z"
          fill="url(#wd-body)"
          stroke="#2a6a9a"
          strokeWidth="1.6"
          filter="url(#wd-soft)"
        />
        <path
          d="M80 22
             C80 22 40 82 40 126
             C40 154 57 176 80 176
             C103 176 120 154 120 126
             C120 82 80 22 80 22 Z"
          fill="url(#wd-core)"
        />
        <ellipse
          cx="58"
          cy="78"
          rx="18"
          ry="28"
          fill="url(#wd-shine)"
          transform="rotate(-18 58 78)"
        />
        <ellipse cx="80" cy="28" rx="6" ry="9" fill="rgba(255,255,255,0.75)" />
        <circle cx="98" cy="118" r="5.5" fill="rgba(255,255,255,0.55)" />
        <circle cx="108" cy="142" r="3.5" fill="rgba(255,255,255,0.4)" />
        <circle cx="52" cy="148" r="4" fill="rgba(255,255,255,0.35)" />
        <ellipse
          cx="80"
          cy="168"
          rx="28"
          ry="7"
          fill="rgba(255,255,255,0.22)"
        />

        {/* Upward arrow — white fill, dark outline (homepage reference) */}
        <path
          d="M80 48 L96 72 L88 72 L88 92 L72 92 L72 72 L64 72 Z"
          fill="#ffffff"
          stroke="#1a2a3a"
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>

      <span className="relative z-10 mt-14 flex w-[68%] flex-col items-center px-1 text-center sm:mt-16">
        <span className="font-display text-[0.72rem] font-extrabold leading-[1.15] text-white drop-shadow-[0_1px_2px_rgba(10,40,70,0.65)] sm:text-[0.82rem]">
          Click or Tap
          <br />
          on this Button
        </span>
        <span className="font-telugu mt-1.5 text-[0.65rem] font-bold leading-snug text-[#e8f6ff] drop-shadow-[0_1px_2px_rgba(10,40,70,0.55)] sm:text-[0.72rem]">
          {te}
        </span>
      </span>
    </Link>
  );
}
