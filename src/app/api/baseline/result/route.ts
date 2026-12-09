import { getSubmissionForPhone } from "@/lib/baselineApi";
import { getSessionPhone, unauthorized } from "@/lib/baselineSession";

export async function GET(request: Request) {
  const id = String(new URL(request.url).searchParams.get("id") ?? "").trim();
  if (!id) {
    return Response.json({ error: "Result id required" }, { status: 400 });
  }
  try {
    const phone = await getSessionPhone(request);
    if (!phone) return unauthorized();
    const submission = await getSubmissionForPhone(id, phone);
    if (!submission) {
      return Response.json({ error: "Result not found" }, { status: 404 });
    }
    return Response.json({ submission });
  } catch (error) {
    console.error("baseline result get failed", error);
    return Response.json({ error: "Could not load result." }, { status: 500 });
  }
}
