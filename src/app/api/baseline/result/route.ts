import { getSubmissionById } from "@/lib/baselineApi";

export async function GET(request: Request) {
  const id = String(new URL(request.url).searchParams.get("id") ?? "").trim();
  if (!id) {
    return Response.json({ error: "Result id required" }, { status: 400 });
  }
  try {
    const submission = await getSubmissionById(id);
    if (!submission) {
      return Response.json({ error: "Result not found" }, { status: 404 });
    }
    return Response.json({ submission });
  } catch (error) {
    console.error("baseline result get failed", error);
    return Response.json({ error: "Could not load result." }, { status: 500 });
  }
}
