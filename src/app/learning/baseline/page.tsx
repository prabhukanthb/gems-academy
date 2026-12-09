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
        Choose <strong>Beginner</strong> or <strong>Elementary</strong>, fill
        your details, then take the matching paper. Beginner corrects 25
        sentences; Elementary completes Learner&apos;s Initial Status. Answers
        save on this device for preview.
      </p>
      <p className="font-telugu text-sm text-[#4a6a8a]">
        Beginner లేదా Elementary ఎంచుకుని వివరాలు నింపి పరీక్ష రాయండి. ఫలితం
        చూడటానికి సమాధానాలు ఈ పరికరంపై సేవ్ అవుతాయి.
      </p>

      <BaselineTestFlow />

      <NavFooter backHref="/learning" />
    </SiteShell>
  );
}
