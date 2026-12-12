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
        Write your name and details, then take <strong>Beginner</strong>,{" "}
        <strong>Elementary</strong>, or <strong>Standard</strong>. After you
        finish, open your result link to preview or print.
      </p>
      <p className="font-telugu text-sm text-[#4a6a8a]">
        పేరు మరియు వివరాలు రాసి పరీక్ష రాయండి. పూర్తయిన తర్వాత ఫలిత లింక్‌తో
        ప్రివ్యూ లేదా ప్రింట్ చేయవచ్చు.
      </p>

      <BaselineTestFlow />

      <NavFooter backHref="/learning" />
    </SiteShell>
  );
}
