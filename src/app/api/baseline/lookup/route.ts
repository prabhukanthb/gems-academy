import {
  assertSameOriginWrite,
  lookupPhone,
  normalizePhone,
  readLimitedJson,
} from "@/lib/baselineApi";
import {
  assertNotLocked,
  withAuthDelay,
} from "@/lib/baselineThrottle";

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  const parsed = await readLimitedJson(request, 2_048);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value as { phone?: string };

  const phone = normalizePhone(String(body.phone ?? ""));
  if (!phone) {
    return Response.json(
      { error: "Enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }

  const locked = await assertNotLocked(phone);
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
