import { revalidateTag } from "next/cache";
import { log } from "@/server/auth";
import { door } from "@/server/door";
import { loadSiteNow, refreshAgain, SITE_TAG } from "@/server/site";
import { backupKinds, store } from "@/server/store";

type Backup = { bodyEvolutionBackup?: number; more?: boolean; records?: Record<string, Record<string, unknown>>; photos?: Record<string, string> };

/** Puts a backup back. A large one arrives in parts, all but the last marked "more". Records in the file replace the ones with the same id; anything newer stays. */
export async function POST(request: Request) {
  const me = await door("settings", request);
  if (me instanceof Response) return me;
  const b = (await request.json().catch(() => null)) as Backup | null;
  if (b?.bodyEvolutionBackup !== 1 || typeof b.records !== "object" || !b.records) return Response.json({ error: "That is not a backup made here." }, { status: 400 });
  let n = 0;
  for (const kind of backupKinds) {
    for (const [id, data] of Object.entries(b.records[kind] ?? {})) {
      if (!id || id.length > 200 || typeof data !== "object" || data === null) continue;
      // The order number only ever goes up, so no number is used twice
      if (kind === "setting" && id === "order-number") await store.change<{ n: number }>(kind, id, (o) => ({ n: Math.max(o?.n ?? 0, Number((data as { n?: number }).n) || 0) }));
      else await store.put(kind, id, data);
      n++;
    }
  }
  for (const [id, data] of Object.entries(b.photos ?? {})) if (/^[a-z0-9]{16,40}\.webp$/.test(id) && typeof data === "string") await store.putFile(id, Buffer.from(data, "base64"));
  if (b.more) return Response.json({ n });
  revalidateTag(SITE_TAG, { expire: 0 });
  refreshAgain();
  await loadSiteNow();
  await log(me.name, "Restored a backup");
  return Response.json({ n });
}
