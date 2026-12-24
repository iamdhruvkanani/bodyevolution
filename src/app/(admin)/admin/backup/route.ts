import { indiaDate } from "@/lib/slots";
import { log } from "@/server/auth";
import { door, fileReply } from "@/server/door";
import { backupKinds, store } from "@/server/store";

/** Everything except accounts, in one readable file. It holds health details: keep it somewhere safe. */
export async function GET() {
  const me = await door("settings");
  if (me instanceof Response) return me;
  const records: Record<string, Record<string, unknown>> = {};
  for (const k of backupKinds) records[k] = Object.fromEntries(await store.entries(k));
  await log(me.name, "Downloaded a backup");
  // Sent piece by piece, one photo at a time: hosts such as Vercel refuse a reply over 4.5 MB in one go
  async function* pieces() {
    yield `{"bodyEvolutionBackup":1,"at":${JSON.stringify(new Date().toISOString())},"records":${JSON.stringify(records)},"photos":{`;
    let first = true;
    for (const id of Object.keys(records.media)) {
      const f = await store.getFile(id);
      if (!f) continue;
      yield `${first ? "" : ","}${JSON.stringify(id)}:"${f.toString("base64")}"`;
      first = false;
    }
    yield "}}";
  }
  const it = pieces(), enc = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async pull(c) {
      const { value, done } = await it.next(); // a problem here breaks the download off, so half a backup never looks whole
      if (done) c.close(); else c.enqueue(enc.encode(value));
    },
  });
  return fileReply(body, `body-evolution-backup-${indiaDate(Date.now())}.json`, "application/json");
}
