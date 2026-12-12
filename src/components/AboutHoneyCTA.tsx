"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { roundedHexAt } from "@/lib/hexPaths";
import { ui } from "@/lib/content";

/** Symmetrical nectar honeycomb — equal outer cells, About Us in the center. */
export function AboutHoneyCTA() {
  const CX = 110;
  const CY = 110;
  // All seven cells equal size and shape for a clean flower
  const R = 34;
  const r = 34;
  const SQRT3 = Math.sqrt(3);
  // Touching distance for pointy-top neighbors (flat-to-flat)
  const dist = SQRT3 * r;

  // Pointy-top neighbors: E, SE, SW, W, NW, NE (equal spacing)
  // Round coords so SSR and client SVG attrs match (avoids hydration mismatch).
  const round = (n: number) => Math.round(n * 1000) / 1000;
  const angles = [0, 60, 120, 180, 240, 300];
  const outer = angles.map((deg, i) => {
    const rad = (deg * Math.PI) / 180;
    return {
      id: i,
      cx: round(CX + dist * Math.cos(rad)),
      cy: round(CY + dist * Math.sin(rad)),
      r,
    };
  });

  return (
    <Link
      href="/about"
      aria-label={`${ui.aboutUs.en} · ${ui.aboutUs.te}`}
      className="about-honey gloss-hex group relative mx-auto block w-[min(100%,18.5rem)] select-none transition-transform duration-300 hover:-translate-y-1.5 hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0b020]"
      style={
        {
          "--hex-base-a": "#fff6c0",
          "--hex-base-b": "#f0a818",
          "--hex-base-c": "#b86808",
        } as CSSProperties
      }
    >
      <svg
        viewBox="0 0 220 220"
        className="mx-auto block h-auto w-full drop-shadow-[0_16px_32px_rgba(120,70,10,0.34)] transition-[filter] duration-300 group-hover:drop-shadow-[0_14px_28px_rgba(0,0,0,0.5)]"
        aria-hidden
      >
        <defs>
          <linearGradient id="ah-nectar" x1="0.2" y1="0" x2="0.85" y2="1">
            <stop
              className="hex-stop-a"
              offset="0%"
              style={{ stopColor: "var(--hex-a)" }}
            />
            <stop
              className="hex-stop-b"
              offset="48%"
              style={{ stopColor: "var(--hex-b)" }}
            />
            <stop
              className="hex-stop-c"
              offset="100%"
              style={{ stopColor: "var(--hex-c)" }}
            />
          </linearGradient>
          <linearGradient id="ah-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff6a8" />
            <stop offset="40%" stopColor="#ffd24a" />
            <stop offset="100%" stopColor="#b07808" />
          </linearGradient>
          <radialGradient id="ah-glow" cx="50%" cy="50%" r="48%">
            <stop offset="0%" stopColor="rgba(255,248,200,0.5)" />
            <stop offset="55%" stopColor="rgba(240,176,32,0.18)" />
            <stop offset="100%" stopColor="rgba(160,90,10,0)" />
          </radialGradient>
          <filter id="ah-soft" x="-18%" y="-18%" width="136%" height="136%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b" />
            <feOffset dy="1.2" result="o" />
            <feComponentTransfer in="o" result="s">
              <feFuncA type="linear" slope="0.26" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="s" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse
          cx={CX}
          cy={CY}
          rx="94"
          ry="94"
          fill="url(#ah-glow)"
          className="about-nectar-glow"
        />

        <g
          stroke="#6a4010"
          strokeWidth="1.3"
          strokeLinejoin="round"
          filter="url(#ah-soft)"
        >
          {outer.map((cell) => (
            <g key={`cell-${cell.id}`}>
              <path
                d={roundedHexAt(cell.cx, cell.cy, cell.r + 1.1)}
                fill="url(#ah-rim)"
              />
              <path
                d={roundedHexAt(cell.cx, cell.cy, cell.r)}
                fill="url(#ah-nectar)"
              />
            </g>
          ))}
          <g>
            <path
              d={roundedHexAt(CX, CY, R + 1.5)}
              fill="url(#ah-rim)"
            />
            <path d={roundedHexAt(CX, CY, R)} fill="url(#ah-nectar)" />
          </g>
        </g>

        {outer.map((cell) => (
          <ellipse
            key={`flare-${cell.id}`}
            className="hex-flare"
            cx={cell.cx}
            cy={round(cell.cy - cell.r * 0.4)}
            rx={cell.r * 0.36}
            ry={cell.r * 0.13}
            fill="rgba(255,255,255,0.5)"
          />
        ))}
        <ellipse
          className="hex-flare"
          cx={CX}
          cy={round(CY - R * 0.36)}
          rx={R * 0.4}
          ry={R * 0.14}
          fill="rgba(255,255,255,0.55)"
        />
      </svg>

      <span
        className="pointer-events-none absolute z-10 flex flex-col items-center justify-center text-center"
        style={{
          left: "50%",
          top: "50%",
          width: "30%",
          height: "30%",
          transform: "translate(-50%, -50%)",
        }}
      >
        <span className="hex-title font-display text-[0.95rem] font-extrabold leading-[1.05] tracking-[0.02em] text-[#5a2808] transition-colors duration-300 sm:text-[1.1rem]">
          {ui.aboutUs.en}
        </span>
        <span className="hex-te font-telugu mt-0.5 text-[0.65rem] font-bold leading-snug text-[#6a3010] transition-colors duration-300 sm:text-[0.75rem]">
          {ui.aboutUs.te}
        </span>
      </span>
    </Link>
  );
}
