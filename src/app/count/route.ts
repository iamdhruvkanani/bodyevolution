import { features } from "@/config/features";
import { loadSiteNow } from "@/server/site";
import { countVisit } from "@/server/visits";

/** Pages of the website say here that they were opened. Always the same answer, whatever was sent. */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  const from = request.headers.get("origin"), host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!from || !URL.canParse(from) || new URL(from).host !== host) return done;
  if (Number(request.headers.get("content-length") ?? 0) > 8000) return done;
  try {
    const text = await request.text();
    if (text.length > 8000) return done;
    await loadSiteNow();
    if (features.countVisits) await countVisit(JSON.parse(text));
  } catch (e) {
    if (!(e instanceof SyntaxError)) console.error("Visit not counted:", e instanceof Error ? e.message : e);
  }
  return done;
}
