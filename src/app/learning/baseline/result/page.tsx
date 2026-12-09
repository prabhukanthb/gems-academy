import { Suspense } from "react";
import { SiteShell } from "@/components/SiteShell";
import { NavFooter } from "@/components/NavFooter";
import { BaselineResultView } from "@/components/BaselineResultView";

export const metadata = { title: "Baseline Test Result" };

export default function BaselineResultPage() {
  return (
    <SiteShell>
      <h1 className="anim-enter font-display text-3xl font-bold text-[#1a4f8a]">
        Baseline result
      </h1>
      <p className="font-telugu anim-enter text-lg text-[#3a5a7a]">
        బేస్‌లైన్ ఫలితం
      </p>
      <p className="anim-enter-delay-1 mt-2 max-w-xl text-sm text-[#3a5a7a]">
        Preview your saved paper below. Print it, or send it to GEMS on
        WhatsApp for checking.
      </p>

      <Suspense
        fallback={
          <p className="mt-8 text-[#4a6a8a]">Loading… · లోడ్ అవుతోంది…</p>
        }
      >
        <BaselineResultView />
      </Suspense>

      <NavFooter backHref="/learning/baseline" />
    </SiteShell>
  );
}
