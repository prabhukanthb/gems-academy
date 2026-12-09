import {
  assertSameOriginWrite,
  lookupPhone,
  normalizePhone,
} from "@/lib/baselineApi";
import {
  assertNotLocked,
  clientIp,
  withAuthDelay,
} from "@/lib/baselineThrottle";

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

  const ip = clientIp(request);
  const locked = await assertNotLocked(phone, ip);
  if (locked) return locked;

  try {
    const result = await withAuthDelay(() => lookupPhone(phone));
    return Response.json(
      { exists: result.exists },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("baseline lookup failed", error);
    return Response.json({ error: "Lookup failed. Try again." }, { status: 500 });
  }
}
