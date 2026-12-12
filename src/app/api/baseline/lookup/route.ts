import { assertSameOriginWrite } from "@/lib/baselineApi";

/** Phone existence checks are closed — they leaked whether a number is registered. */
export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;
  return Response.json({ error: "Not found" }, { status: 404 });
}
