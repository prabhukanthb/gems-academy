import {
  assertSameOriginWrite,
  lookupPhone,
  normalizePhone,
} from "@/lib/baselineApi";

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  let body: { phone?: string };
  try {
    body = (await request.json()) as { phone?: string };
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const phone = normalizePhone(String(body.phone ?? ""));
  if (!phone) {
    return Response.json(
      { error: "Enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }

  try {
    const result = await lookupPhone(phone);
    return Response.json({ exists: result.exists });
  } catch (error) {
    console.error("baseline lookup failed", error);
    return Response.json({ error: "Lookup failed. Try again." }, { status: 500 });
  }
}
