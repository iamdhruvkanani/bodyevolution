import "server-only";
import { updateTag } from "next/cache";
import * as F from "@/admin/fields";
import { isLines, partOf, screens, type Part } from "@/admin/screens";
import { versePlaces, type PlacedVerse } from "@/content/verses";
import type { ClientReview } from "@/content/client-reviews";
import { programs } from "@/content/programs";
import { hasWords, translate } from "@/i18n/translate";
import { siteDict } from "@/i18n/dict";
import { applyLive, latest, startOf } from "@/lib/live";
import { newId } from "@/server/auth";
import { loadSiteNow, refreshAgain, SITE_TAG } from "@/server/site";
import { store } from "@/server/store";
// Loading these registers their starting values, so the editor can show and restore them
import "@/config/features";
import "@/config/site";
import "@/content/availability";
import "@/content/blog";
import "@/content/booking";
import "@/content/checkout";
import "@/content/client-results";
import "@/content/client-reviews";
import "@/content/coach";
import "@/content/faq";
import "@/content/home";
import "@/content/legal";
import "@/content/login";
import "@/content/membership";
import "@/content/plan-detail";
import "@/content/plans";
import "@/content/program-detail";
import "@/content/referral";
import "@/content/reminders";
import "@/content/reviews";
import "@/content/seo";
import "@/content/stats";
import "@/i18n/phrases";

/** What the website shows now for one piece of content: the starting value with any change laid over it */
export async function currentOf(key: string) {
  return latest(key, (await loadSiteNow())[key]);
}

/** Fills in choices that depend on other content, such as the list of programs */
export function readyPart(part: Part): Part {
  if (part.key !== "home") return part;
  const copy: Part = JSON.parse(JSON.stringify(part));
  for (const g of copy.fields ?? []) if (g.type === "group") for (const f of g.fields) if (f.type === "picks" && f.name === "show") f.options = programs.map((p) => [p.id, p.name]);
  return copy;
}

type Obj = Record<string, unknown>;
const bad = (message: string): F.Problems => [{ at: "", message }];

/** Checks a value against its description. Unknown fields are dropped. */
function check(part: Part, value: unknown): { value: unknown; problems: F.Problems } {
  const problems: F.Problems = [];
  if (isLines(part)) {
    const v = (Array.isArray(value) ? value : []).map((x) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, 500) : "")).filter(Boolean).slice(0, 60);
    return { value: v, problems };
  }
  if (part.list) {
    const rows = F.list(part.list, value, "", problems);
    if (part.key === "programs") for (const r of rows) r.daysPerWeek = (r.week as unknown[]).filter(Boolean).length;
    if (part.key === "coupons") for (const r of rows) r.code = String(r.code).toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (part.key === "posts") for (const r of rows) r.date ||= new Date().toISOString().slice(0, 10);
    if (part.key === "steps") {
      const seen = new Set<string>();
      for (const q of rows.flatMap((s) => s.questions as Obj[])) {
        let id = String(q.id);
        for (let i = 2; seen.has(id); i++) id = `${String(q.id)}-${i}`;
        q.id = id;
        seen.add(id);
        if ((q.type === "one" || q.type === "many") && !(q.options as unknown[]).length) problems.push(...bad(`"${q.label}" needs some choices.`));
        if (q.type !== "one" && q.type !== "many") delete q.options;
        if (q.type !== "number") for (const k of ["unit", "min", "max"]) delete q[k];
        for (const k of ["hint", "placeholder", "unit"]) if (q[k] === "") delete q[k];
        const must: Obj = { email: "email", mobile: "mobile", slot: "slot", remind: "many", goal: "one", name: "text" };
        if (must[id] && q.type !== must[id]) problems.push(...bad(`The kind of answer for "${q.label}" cannot be changed.`));
        if (q.type === "slot" && id !== "slot") problems.push(...bad("There can only be one question for the call time."));
      }
      for (const id of ["name", "email", "mobile", "goal", "slot", "remind"]) if (!seen.has(id)) problems.push(...bad(`The form needs the "${id}" question.`));
    }
    return { value: rows, problems };
  }
  const v = F.fields(part.fields ?? [], value, "", problems);
  if (part.key === "site") {
    const digits = String(v.whatsapp).replace(/\D/g, "");
    v.whatsapp = digits.length === 10 ? `91${digits}` : digits;
    if (digits && (digits.length < 10 || digits.length > 15)) problems.push(...bad("WhatsApp number: check the number of digits."));
    if (v.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v.contactEmail).trim())) problems.push(...bad("Email: that does not look right."));
    v.contactEmail = String(v.contactEmail).trim();
  }
  if (part.key === "business") for (const k of Object.keys(v)) v[k] = String(v[k]).trim();
  if (part.key === "decisions") for (const k of Object.keys(v)) v[k] = String(v[k]).trim().replace(/\.$/, "");
  return { value: v, problems };
}

/* ------------------------------------------ parts with their own screens */
const time = /^([01]\d|2[0-3]):[0-5]\d$/;
const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const own: Record<string, (v: Obj) => { value: unknown; problems: F.Problems }> = {
  verses(v) {
    const out: Record<string, PlacedVerse> = {};
    const problems: F.Problems = [];
    for (const p of versePlaces) {
      const g = v[p.id] as Obj | undefined;
      if (!g) continue;
      const sa = typeof g.sa === "string" ? g.sa.replace(/\s+/g, " ").trim().slice(0, 200) : "";
      if (sa && !/[\u0900-\u097f]/.test(sa)) problems.push(...bad(`${p.page}, ${p.name}: write the verse in Devanagari, for example सत्यमेव जयते.`));
      out[p.id] = { sa, show: g.show === true, strength: g.strength === "soft" || g.strength === "strong" ? g.strength : "normal", source: typeof g.source === "string" ? g.source.trim().slice(0, 200) : "" };
    }
    return { value: out, problems };
  },
  availability(v) {
    const problems: F.Problems = [];
    const num = (k: string, min: number, max: number, label: string) => {
      const n = Number(v[k]);
      if (!Number.isInteger(n) || n < min || n > max) problems.push(...bad(`${label}: enter ${min} to ${max}.`));
      return n;
    };
    const weekly = Object.fromEntries(
      days.map((d) => {
        const rows = ((v.weekly as Obj)?.[d] as string[][]) ?? [];
        const ok = rows.filter((r) => Array.isArray(r) && time.test(r[0]) && time.test(r[1])).slice(0, 6).map(([a, b]) => [a, b]).sort((a, b) => a[0].localeCompare(b[0]));
        ok.forEach(([a, b], i) => {
          if (a >= b) problems.push(...bad(`${d.toUpperCase()}: ${a} to ${b} ends before it starts.`));
          else if (i && a < ok[i - 1][1]) problems.push(...bad(`${d.toUpperCase()}: two of the times overlap.`));
        });
        return [d, ok];
      }),
    );
    const daysOff = [...new Set((Array.isArray(v.daysOff) ? v.daysOff : []).filter((d): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(0, 200);
    return { value: { confirmed: v.confirmed === true, callMinutes: num("callMinutes", 10, 180, "Length of a call"), gapMinutes: num("gapMinutes", 0, 120, "Break after a call"), noticeHours: num("noticeHours", 0, 336, "Notice"), daysAhead: num("daysAhead", 1, 90, "How far ahead"), weekly, daysOff }, problems };
  },
  features: (v) => ({ value: { homeVersion: v.homeVersion === "v1" ? "v1" : "v2", headerVersion: v.headerVersion === "v1" ? "v1" : "v2", dietPlans: v.dietPlans === true, takeBookings: v.takeBookings === true, signUp: v.signUp !== false, countVisits: v.countVisits !== false, showReviews: v.showReviews !== false }, problems: [] }),
  menus: (v) => ({ value: { hidden: (Array.isArray(v.hidden) ? v.hidden : []).filter((h) => typeof h === "string" && /^\/[a-z-]+$/.test(h) && h !== "/book-consultation").slice(0, 20) }, problems: [] }),
  seo(v) {
    const out: Obj = {};
    for (const [k, g] of Object.entries(v).slice(0, 60)) {
      const title = String((g as Obj)?.title ?? "").trim().slice(0, 120), description = String((g as Obj)?.description ?? "").trim().slice(0, 320);
      if (/^\/[a-z-]*$/.test(k) && (title || description)) out[k] = { title, description };
    }
    return { value: out, problems: [] };
  },
  phrases(v) {
    const tidy = (m: unknown) => Object.fromEntries(Object.entries((m ?? {}) as Obj).filter(([k, t]) => typeof t === "string" && t.trim() && k.length <= 2000).slice(0, 4000).map(([k, t]) => [k, (t as string).trim().slice(0, 2000)]));
    return { value: { en: tidy(v.en), hi: tidy(v.hi), gu: tidy(v.gu) }, problems: [] };
  },
};
export const areaOf = (key: string): "site" | "settings" | "business" | null => (key === "availability" ? "business" : key === "features" ? "settings" : own[key] || partOf(key) ? "site" : null);

const titleOf = (key: string) => {
  const p = partOf(key);
  if (p) return p.screen.title === p.part.title ? p.part.title : `${p.screen.title}, ${p.part.title.toLowerCase()}`;
  return ({ verses: "Sanskrit verses", availability: "Call times", features: "Switches", menus: "Menus", seo: "Google titles", phrases: "Words and translations" } as Record<string, string>)[key] ?? key;
};

/* ---------------------------------------------------- saving and undoing */
export type Version = { key: string; title: string; at: number; who: string; /** What it was before this change; null = the starting text */ before: unknown };
const KEEP = 25;

/** Shows a change on the website at once, in this process and in every stored page */
async function publish() {
  updateTag(SITE_TAG);
  refreshAgain();
  const rows = await store.entries<unknown>("content");
  applyLive(Object.fromEntries(rows.sort(([a], [b]) => (a < b ? -1 : 1))));
}

export async function saveContent(key: string, given: unknown, who: string): Promise<{ problems: F.Problems; title: string; value?: unknown }> {
  const title = titleOf(key);
  const part = partOf(key)?.part;
  const { value, problems } = own[key] ? own[key]((given ?? {}) as Obj) : part ? check(readyPart(part), given) : { value: null, problems: bad("This cannot be edited.") };
  if (problems.length) return { problems, title };
  await writeContent(key, value, who);
  return { problems: [], title, value: latest(key, value) };
}

/** value null = back to the starting text */
async function writeContent(key: string, value: unknown, who: string) {
  const before = (await store.get("content", key)) ?? null;
  if (JSON.stringify(before) === JSON.stringify(value)) return;
  await store.put<Version>("history", `${key}|${Date.now()}|${newId(3)}`, { key, title: titleOf(key), at: Date.now(), who, before });
  if (value === null) await store.remove("content", key);
  else await store.put("content", key, value);
  const old = (await versionsOf(key)).slice(KEEP);
  for (const v of old) await store.remove("history", v.id);
  await publish();
}

/** The reviews people may see. Made from the review records, so there is nothing to undo here. */
export async function publishReviews(list: ClientReview[]) {
  if (JSON.stringify((await store.get("content", "clientReviews")) ?? []) === JSON.stringify(list)) return;
  await store.put("content", "clientReviews", list);
  await publish();
}

export async function versionsOf(key: string) {
  const all = await store.entries<Version>("history");
  return all.filter(([, v]) => v.key === key).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.at - a.at);
}
export async function undoTo(id: string, who: string) {
  const v = await store.get<Version>("history", id);
  if (!v) return null;
  await writeContent(v.key, v.before, who);
  return v;
}
export const resetContent = (key: string, who: string) => writeContent(key, null, who).then(() => titleOf(key));

/* ------------------------------------------------------- missing words */
/** New English text from the admin that has no Hindi or Gujarati yet */
export async function untranslated(): Promise<{ text: string; where: string; hi: boolean; gu: boolean }[]> {
  const saved = await loadSiteNow();
  const dicts = { hi: await siteDict("hi"), gu: await siteDict("gu") };
  const seen = new Map<string, { text: string; where: string; hi: boolean; gu: boolean }>();
  for (const s of screens) {
    if (s.id === "legal" || s.group === "old") continue; // English on purpose
    for (const p of s.parts) {
      const v = saved[p.key];
      if (v === undefined) continue;
      const list = p.list;
      const texts = isLines(p) ? (v as string[]) : list ? (v as Obj[]).flatMap((x) => F.textsIn(list.kinds?.find((k) => k.is in x)?.fields ?? list.fields, x)) : F.textsIn(p.fields ?? [], v);
      for (const raw of texts) {
        const text = raw.trim().replace(/\s+/g, " ");
        if (!hasWords(text) || seen.has(text)) continue;
        const need = { hi: translate(text, dicts.hi) === text, gu: translate(text, dicts.gu) === text };
        if (need.hi || need.gu) seen.set(text, { text, where: s.title, ...need });
      }
    }
  }
  return [...seen.values()];
}

/** Every photo the website uses now */
export async function photosInUse() {
  const text = JSON.stringify(await loadSiteNow());
  return (src: string) => text.includes(`"${src}"`);
}
export function stockPhotos() {
  const keys = ["home", "programs", "plans", "posts", "login"];
  return [...new Set(keys.flatMap((k) => JSON.stringify(startOf(k) ?? "").match(/\/images\/[\w/-]+\.(?:jpe?g|png|webp)/g) ?? []))].sort();
}
