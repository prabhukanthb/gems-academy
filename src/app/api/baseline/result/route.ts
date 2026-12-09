import { getSubmissionForPhone, normalizePhone } from "@/lib/baselineApi";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = String(url.searchParams.get("id") ?? "").trim();
  const phone = normalizePhone(url.searchParams.get("phone") ?? "");
  if (!id || !phone) {
    return Response.json({ error: "id and phone required" }, { status: 400 });
  }
  try {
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
