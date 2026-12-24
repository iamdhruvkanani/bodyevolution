import { createHash, timingSafeEqual } from "node:crypto";
import { sendDueReminders } from "@/server/notify";
import { askForReviews } from "@/server/reviews";
import { loadSiteNow } from "@/server/site";
import { tidy } from "@/server/visits";

export const maxDuration = 60;
const print = (s: string) => createHash("sha256").update(s).digest();

/**
 * Sends the reminders that are due. Something outside calls this every ten minutes
 * with the secret CRON_SECRET (Supabase does it: docs/EMAIL.md). Calling it more
 * often is harmless: nothing goes out twice.
 */
async function run(request: Request) {
  const key = process.env.CRON_SECRET ?? "", given = request.headers.get("authorization") ?? "";
  if (key.length < 16 || !timingSafeEqual(print(given), print(`Bearer ${key}`))) return new Response("Not found", { status: 404 });
  try {
    await loadSiteNow();
    await tidy(); // yesterday's visits become totals, even on a quiet day
    const sent = await sendDueReminders();
    return Response.json({ ...sent, asked: await askForReviews() }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Reminders failed:", e instanceof Error ? e.message : e);
    return Response.json({ error: "Reminders failed" }, { status: 500 });
  }
}
export { run as GET, run as POST };
