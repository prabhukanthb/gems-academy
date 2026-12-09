import { SiteShell } from "@/components/SiteShell";
import { NavFooter } from "@/components/NavFooter";
import { BaselineTestFlow } from "@/components/BaselineTestFlow";
import { ui } from "@/lib/content";

export const metadata = { title: "Baseline Test" };

export default function BaselinePage() {
  return (
    <SiteShell>
      <h1 className="anim-enter font-display text-3xl font-bold text-[#1a4f8a]">
        {ui.baselineTests.en}
      </h1>
      <p className="font-telugu anim-enter text-lg text-[#3a5a7a]">
        {ui.baselineTests.te}
      </p>
      <p className="anim-enter-delay-1 mt-3 max-w-xl text-[#1a2a3a]">
        Fill your details first. Then rewrite each spoken-English sentence
        correctly. Your answers are saved on this device so you can preview the
        result.
      </p>
      <p className="font-telugu text-sm text-[#4a6a8a]">
        ముందు మీ వివరాలు నింపండి. తర్వాత ప్రతి వాక్యాన్ని సరిగ్గా రాయండి. ఫలితం
        చూడటానికి మీ సమాధానాలు ఈ పరికరంపై సేవ్ అవుతాయి.
      </p>

      <BaselineTestFlow />

      <NavFooter backHref="/learning" />
    </SiteShell>
  );
}
