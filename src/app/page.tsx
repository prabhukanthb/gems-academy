import { SiteShell } from "@/components/SiteShell";
import { CrestBadge } from "@/components/CrestBadge";
import { WaterDropCTA } from "@/components/WaterDropCTA";
import { AboutHoneyCTA } from "@/components/AboutHoneyCTA";
import { WelcomeHex } from "@/components/WelcomeHex";
import { ui } from "@/lib/content";

export default function LandingPage() {
  return (
    <SiteShell showBrand={false}>
      <div className="relative flex flex-1 flex-col items-center gap-4 py-2 text-center sm:gap-5 sm:py-4">
        {/* Crest floats top-right; welcome stays centered with the stack below */}
        <div className="anim-enter relative z-10 flex w-full justify-center">
          <WelcomeHex />
          <div className="pointer-events-none absolute right-0 top-0 w-[4.75rem] sm:w-[6.25rem] md:w-[7.25rem]">
            <CrestBadge className="max-w-none drop-shadow-[0_8px_14px_rgba(20,40,80,0.2)]" />
          </div>
        </div>

        <div className="anim-enter-delay-2 relative z-10 flex w-full justify-center">
          <WaterDropCTA href="/hub" en={ui.clickHint.en} te={ui.clickHint.te} />
        </div>

        <div className="anim-enter-delay-3 relative z-10 flex w-full justify-center">
          <AboutHoneyCTA />
        </div>
      </div>
    </SiteShell>
  );
}
