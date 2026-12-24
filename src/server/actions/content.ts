"use server";

import { refresh } from "next/cache";
import type { Result } from "@/admin/types";
import { patternOf } from "@/i18n/translate";
import { act, isId, Oops, text } from "@/server/act";
import { log } from "@/server/auth";
import { areaOf, currentOf, photosInUse, resetContent, saveContent, undoTo } from "@/server/content";
import { store } from "@/server/store";

type Saved = Result & { problems?: { at: string; message: string }[]; value?: unknown };

/** Saves one piece of the website. It is live as soon as this returns. */
export async function savePart(key: string, value: unknown): Promise<Saved> {
  const area = areaOf(String(key));
  if (!area) return { ok: false, error: "This cannot be edited." };
  let extra: Partial<Saved> = {};
  const r = await act(area, async (me) => {
    if (JSON.stringify(value ?? null).length > 2_000_000) throw new Oops("That is too much to save at once.");
    const { problems, title, value: now } = await saveContent(key, value, me.name);
    if (problems.length) {
      extra = { problems };
      throw new Oops(problems[0].message);
    }
    extra = { value: now };
    await log(me.name, `Changed ${title}`);
    refresh();
  });
  return { ...r, ...extra } as Saved;
}

export async function resetPart(key: string): Promise<Result> {
  const area = areaOf(String(key));
  if (!area) return { ok: false, error: "This cannot be edited." };
  return act(area, async (me) => {
    await log(me.name, `Put back the starting text of ${await resetContent(key, me.name)}`);
    refresh();
  });
}

/** Goes back to how it was before one change */
export async function undoChange(id: string): Promise<Result> {
  const key = String(id).split("|")[0];
  const area = areaOf(key);
  if (!area) return { ok: false, error: "This change is no longer kept." };
  return act(area, async (me) => {
    const v = await undoTo(String(id), me.name);
    if (!v) throw new Oops("This change is no longer kept.");
    await log(me.name, `Undid a change to ${v.title}`);
    refresh();
  });
}

/** One piece of text, in up to three languages. An empty box goes back to the usual words. */
export async function savePhrase(source: string, words: { en?: string; hi?: string; gu?: string }): Promise<Result> {
  return act("site", async (me) => {
    const key = patternOf(text(source, 2000).replace(/\s+/g, " "));
    if (!key) throw new Oops("Paste the text first.");
    const now = (await currentOf("phrases")) as Record<"en" | "hi" | "gu", Record<string, string>>;
    const next = { en: { ...now.en }, hi: { ...now.hi }, gu: { ...now.gu } };
    for (const l of ["en", "hi", "gu"] as const) {
      const v = words?.[l];
      if (v === undefined) continue;
      const t = text(v, 2000);
      const gaps = (s: string) => (s.match(/#|\{[a-z\d]+\}/g) ?? []).length;
      if (t && gaps(t) !== gaps(key)) throw new Oops("Keep every # and {word} where a number or name goes in.");
      if (t && !(l === "en" && t === key)) next[l][key] = t;
      else delete next[l][key];
    }
    const { problems } = await saveContent("phrases", next, me.name);
    if (problems.length) throw new Oops(problems[0].message);
    await log(me.name, `Changed the words "${key.slice(0, 60)}"`);
    refresh();
  });
}

export async function deletePhoto(id: string): Promise<Result> {
  return act("site", async (me) => {
    if (!isId(String(id).replace(".webp", ""))) throw new Oops("Photo not found.");
    if ((await photosInUse())(`/media/${id}`)) throw new Oops("This photo is on the website. Choose another there first.");
    await store.remove("media", id);
    await store.removeFile(id);
    await log(me.name, "Deleted a photo");
    refresh();
  });
}
export async function describePhoto(id: string, name: string): Promise<Result> {
  return act("site", async () => {
    const m = await store.change<{ name: string }>("media", String(id), (o) => (o ? { ...o, name: text(name, 120) || o.name } : undefined));
    if (!m) throw new Oops("Photo not found.");
    refresh();
  });
}
