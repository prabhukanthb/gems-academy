import { InfoPage } from "@/components/InfoPage";
import { CommentsForm } from "@/components/CommentsForm";
import { ui } from "@/lib/content";

export const metadata = { title: "Your Comments" };

export default function CommentsPage() {
  return (
    <InfoPage title={ui.yourComments} backHref="/learning" accent="#1e7a3a">
      <p className="text-lg leading-relaxed">
        Share feedback about your GEMS experience. Write in English or Telugu —
        we read both.
      </p>
      <p className="font-telugu leading-relaxed text-[#3a5a7a]">
        మీ GEMS అనుభవం గురించి అభిప్రాయం పంచుకోండి. ఇంగ్లీష్ లేదా తెలుగులో
        రాయండి — మేము రెండూ చదువుతాము.
      </p>
      <CommentsForm />
    </InfoPage>
  );
}
