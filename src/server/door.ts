import "server-only";
import { can, getMe, type Area, type Me } from "@/server/auth";

/** For addresses that send or take files: the signed-in person, or the answer to give instead */
export async function door(area: Area | undefined, request?: Request): Promise<Me | Response> {
  const me = await getMe();
  if (!me) return Response.json({ error: "Please sign in again." }, { status: 401 });
  if (area && !can(me, area)) return Response.json({ error: "You do not have access to this." }, { status: 403 });
  // Another website must not be able to send something in your name
  if (request && request.method !== "GET") {
    const from = request.headers.get("origin"), host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    if (!from || !URL.canParse(from) || new URL(from).host !== host) return Response.json({ error: "This came from another website." }, { status: 403 });
  }
  return me;
}
export const fileReply = (body: string | ReadableStream<Uint8Array>, name: string, type: string) => new Response(body, { headers: { "Content-Type": `${type}; charset=utf-8`, "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" } });
