import { assertSameOriginWrite } from "@/lib/baselineApi";

/** Closed — phone existence checks are not part of the exam flow. */
export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;
  return Response.json({ error: "Not found" }, { status: 404 });
}
