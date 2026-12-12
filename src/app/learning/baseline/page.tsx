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
        Login with your mobile number and PIN, save student details, then take{" "}
        <strong>Beginner</strong>, <strong>Elementary</strong>, or{" "}
        <strong>Standard</strong> anytime. Saved results reopen when you sign in
        again with the same number and PIN.
      </p>
      <p className="font-telugu text-sm text-[#4a6a8a]">
        మొబైల్ నంబర్ మరియు PIN తో లాగిన్ అయి వివరాలు సేవ్ చేసి ఏ స్థాయి పరీక్షైనా
        రాయండి. అదే నంబర్ మరియు PIN తో మళ్లీ సైన్ ఇన్ అయితే ఫలితాలు చూడవచ్చు.
      </p>

      <BaselineTestFlow />

      <NavFooter backHref="/learning" />
    </SiteShell>
  );
}
