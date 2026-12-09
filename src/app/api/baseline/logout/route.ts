import { assertSameOriginWrite } from "@/lib/baselineApi";
import {
  clearSessionCookieHeader,
  destroySession,
} from "@/lib/baselineSession";

export async function POST(request: Request) {
  const blocked = assertSameOriginWrite(request);
  if (blocked) return blocked;
  try {
    await destroySession(request);
  } catch (error) {
    console.error("baseline logout failed", error);
  }
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": clearSessionCookieHeader(),
    },
  });
}
