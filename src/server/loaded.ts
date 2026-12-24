import "server-only";
import { when } from "@/admin/when";
import { currentOf, stockPhotos, versionsOf } from "@/server/content";
import { loadSiteNow } from "@/server/site";
import { store } from "@/server/store";

/** One piece of content with its earlier versions, ready for an editor */
export async function loaded(key: string) {
  const [value, past, site] = await Promise.all([currentOf(key), versionsOf(key), loadSiteNow()]);
  const now = Date.now();
  return { value: JSON.parse(JSON.stringify(value)), changed: site[key] !== undefined || past.length > 0, past: past.slice(0, 12).map((v) => ({ id: v.id, when: when(v.at, now), who: v.who })) };
}

export type Media = { id: string; name: string; at: number; by: string; w: number; h: number; kb: number };
/** Uploaded photos first, then the ones the website came with */
export async function photoShelf() {
  const mine = (await store.all<Media>("media")).sort((a, b) => b.at - a.at);
  return [...mine.map((m) => ({ src: `/media/${m.id}`, name: m.name })), ...stockPhotos().map((src) => ({ src, name: src.split("/").pop()!.replace(/\.\w+$/, "").replace(/-/g, " ") }))];
}
