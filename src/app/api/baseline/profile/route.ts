import {
  assertSameOriginWrite,
  getProfile,
  listSubmissions,
  normalizePhone,
  saveProfile,
} from "@/lib/baselineApi";

export async function GET(request: Request) {
  const phone = normalizePhone(
    new URL(request.url).searchParams.get("phone") ?? "",
  );
  if (!phone) {
    return Response.json({ error: "Phone required" }, { status: 400 });
  }
  try {
    const profile = await getProfile(phone);
    if (!profile) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    const submissions = await listSubmissions(phone);
    return Response.json({ profile, submissions });
  } catch (error) {
    console.error("baseline profile get failed", error);
    return Response.json({ error: "Could not load profile." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;

  let body: {
    phone?: string;
    name?: string;
    className?: string;
    school?: string;
    parentName?: string;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const phone = normalizePhone(String(body.phone ?? ""));
  const name = String(body.name ?? "").trim();
  const className = String(body.className ?? "").trim();
  const school = String(body.school ?? "").trim();
  const parentName = String(body.parentName ?? "").trim();

  if (!phone) {
    return Response.json(
      { error: "Enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }
  if (!name || !className || !school || !parentName) {
    return Response.json(
      { error: "Please fill every student detail field." },
      { status: 400 },
    );
  }

  try {
    const profile = await saveProfile({
      phone,
      name,
      className,
      school,
      parentName,
    });
    return Response.json({ profile });
  } catch (error) {
    console.error("baseline profile save failed", error);
    return Response.json({ error: "Could not save details." }, { status: 500 });
  }
}
