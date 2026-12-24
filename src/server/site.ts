import "server-only";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { after } from "next/server";
import { applyLive } from "@/lib/live";
import { store } from "@/server/store";

export const SITE_TAG = "site";
/** Only needed on the server, so not sent to every visitor */
const serverOnly = (key: string) => key === "posts" || key === "emails" || key === "seo" || key === "clientReviews" || key.startsWith("legal.");

type Saved = { at: number; data: Record<string, unknown> };

async function readNow(): Promise<Saved> {
  const at = Date.now();
  const rows = await store.entries<unknown>("content");
  return { at, data: Object.fromEntries(rows.sort(([a], [b]) => (a < b ? -1 : 1))) };
}

/** Everything changed in the admin, by key. Kept until the next save (and re-read every ten minutes to be safe). */
async function readSite(): Promise<Saved> {
  "use cache";
  cacheTag(SITE_TAG);
  cacheLife({ stale: 300, revalidate: 600, expire: 31_536_000 });
  return readNow();
}

/** What is in place now. A page that started before a save must never put older words back over newer ones. */
let latest: Saved = { at: 0, data: {} };
function putInPlace(next: Saved) {
  if (next.at >= latest.at) {
    latest = next;
    applyLive(next.data);
  }
  return latest.data;
}

/** Puts the admin's changes in place. Every page waits for this in the root layout; metadata, the sitemap and share pictures call it themselves. */
export const loadSite = async () => putInPlace(await readSite());
/** The same, straight from storage. For the admin and for forms, which must never work from a kept copy. */
export const loadSiteNow = async () => putInPlace(await readNow());

/**
 * Call after a save, once the website has been told to refresh. A page being made at the
 * very moment of the save could be kept with the old words, so everything is refreshed
 * once more when such pages are done.
 */
export function refreshAgain() {
  after(async () => {
    await new Promise((r) => setTimeout(r, 2000));
    revalidateTag(SITE_TAG, { expire: 0 });
  });
}

/** The same changes for the browser, safe to write inside a script tag */
export async function siteScript() {
  const data = Object.fromEntries(Object.entries(await loadSite()).filter(([k]) => !serverOnly(k)));
  return `window.__be=${JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029")};`;
}
