import { indiaDate } from "@/lib/slots";
import { log } from "@/server/auth";
import { door, fileReply } from "@/server/door";
import { backupKinds, store } from "@/server/store";

/** Everything except accounts, in one readable file. It holds health details: keep it somewhere safe. */
export async function GET() {
  const me = await door("settings");
  if (me instanceof Response) return me;
  const records: Record<string, Record<string, unknown>> = {}, photos: Record<string, string> = {};
  for (const k of backupKinds) records[k] = Object.fromEntries(await store.entries(k));
  for (const id of Object.keys(records.media)) {
    const f = await store.getFile(id);
    if (f) photos[id] = f.toString("base64");
  }
  await log(me.name, "Downloaded a backup");
  return fileReply(JSON.stringify({ bodyEvolutionBackup: 1, at: new Date().toISOString(), records, photos }), `body-evolution-backup-${indiaDate(Date.now())}.json`, "application/json");
}
