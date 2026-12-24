/**
 * VISIT FIGURES, and how they add up. Plain functions, no storage: see src/server/visits.ts.
 *
 * A Visit is one browser on one day, under a code that cannot be traced back to anyone. When the day
 * is over its visits become one Day of totals and are deleted, so nothing about a single visitor is kept.
 */
export type Visit = {
  d: string;
  /** First and last sign of life */
  at: number;
  last: number;
  /** Pages in the order they were opened, with the seconds each was looked at */
  p: [path: string, seconds: number][];
  src: string;
  /** From an address made under Reports, Links: "instagram / bio" */
  link: string;
  lang: string;
  dev: string;
  city: string;
  /** Steps reached, once each: "booking_step:goal" */
  did: string[];
  /** Times this browser reported, so one cannot fill the storage */
  n: number;
};
/** views, people, seconds, views that were timed, first page of a visit, last page, people who also sent the booking form */
export type PageSum = { v: number; u: number; s: number; t: number; i: number; o: number; f: number };
/** [people, people who sent the booking form] */
export type Pair = [number, number];
export type Day = {
  d: string;
  people: number;
  views: number;
  /** Saw one page only and did nothing on it */
  one: number;
  hours: number[];
  pages: Record<string, PageSum>;
  from: Record<string, Pair>;
  links: Record<string, Pair>;
  lang: Record<string, number>;
  dev: Record<string, number>;
  city: Record<string, number>;
  did: Record<string, number>;
  sample?: true;
};

export const SENT = "booking_pay", FORM = "/book-consultation", OTHER = "(other)";
export const emptyDay = (d: string): Day => ({ d, people: 0, views: 0, one: 0, hours: Array(24).fill(0), pages: {}, from: {}, links: {}, lang: {}, dev: {}, city: {}, did: {} });
const INDIA = 330 * 60_000;

/** The entry under a name, made if it is new. Names come from visitors, so only real entries count, and a list cannot grow without end. */
function at<T>(rec: Record<string, T>, name: string, start: () => T, most = 400): T {
  let k = name;
  if (!Object.hasOwn(rec, k) && Object.keys(rec).length >= most) k = OTHER;
  if (!Object.hasOwn(rec, k)) rec[k] = start();
  return rec[k];
}
const bump = (rec: Record<string, number>, name: string, by = 1) => {
  if (!name) return;
  at(rec, name, () => 0);
  rec[Object.hasOwn(rec, name) ? name : OTHER] += by;
};
const noPage = (): PageSum => ({ v: 0, u: 0, s: 0, t: 0, i: 0, o: 0, f: 0 });
const noPair = (): Pair => [0, 0];

/** One day's visits as totals */
export function dayOf(d: string, visits: Visit[]): Day {
  const day = emptyDay(d);
  for (const v of visits) {
    if (!v.p.length) continue;
    const sent = v.did.includes(SENT) ? 1 : 0;
    day.people++;
    day.views += v.p.length;
    if (v.p.length === 1 && !v.did.length) day.one++;
    day.hours[new Date(v.at + INDIA).getUTCHours()]++;
    for (const [path, s] of v.p) {
      const p = at(day.pages, path, noPage);
      p.v++;
      if (s > 0) { p.s += s; p.t++; }
    }
    for (const path of new Set(v.p.map(([x]) => x))) {
      const p = at(day.pages, path, noPage);
      p.u++;
      p.f += sent;
    }
    at(day.pages, v.p[0][0], noPage).i++;
    at(day.pages, v.p.at(-1)![0], noPage).o++;
    const from = at(day.from, v.src, noPair);
    from[0]++;
    from[1] += sent;
    if (v.link) {
      const l = at(day.links, v.link, noPair);
      l[0]++;
      l[1] += sent;
    }
    bump(day.lang, v.lang);
    bump(day.dev, v.dev);
    bump(day.city, v.city);
    for (const x of new Set(v.did)) bump(day.did, x);
  }
  return day;
}

/** Many days as one */
export function addUp(days: Day[]): Day {
  const all = emptyDay("");
  for (const day of days) {
    all.people += day.people;
    all.views += day.views;
    all.one += day.one;
    day.hours.forEach((n, h) => (all.hours[h] += n));
    for (const [k, p] of Object.entries(day.pages)) {
      const to = at(all.pages, k, noPage, 2000);
      for (const f of Object.keys(to) as (keyof PageSum)[]) to[f] += p[f] ?? 0;
    }
    for (const list of ["from", "links"] as const) for (const [k, [a, b]] of Object.entries(day[list])) { const to = at(all[list], k, noPair, 2000); to[0] += a; to[1] += b; }
    for (const list of ["lang", "dev", "city", "did"] as const) for (const [k, n] of Object.entries(day[list])) bump(all[list], k, n);
  }
  return all;
}

/* ------------------------------------------------------- where people come from */
export const DIRECT = "direct", FRIEND = "friend";
export const sourceNames: Record<string, string> = {
  instagram: "Instagram", whatsapp: "WhatsApp", google: "Google", facebook: "Facebook", youtube: "YouTube", friend: "A friend", direct: "Typed in or unknown",
  bing: "Bing", duckduckgo: "DuckDuckGo", x: "X", linkedin: "LinkedIn", telegram: "Telegram", ai: "ChatGPT and other AI", email: "Email", offline: "Poster, card or in person",
};
/** Those a person can pick for a client, or for a link */
export const pickSources = ["instagram", "whatsapp", "google", "facebook", "youtube", "friend", "telegram", "linkedin", "x", "email", "offline"];
export const sourceName = (id: string) => (id === OTHER ? "Others" : Object.hasOwn(sourceNames, id) ? sourceNames[id] : id);

const hosts: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "instagram"], [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"], [/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/, "facebook"], [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/, "ai"], [/^(mail\.google\.com|outlook\.(live|office)\.com)$/, "email"], [/(^|\.)google\.[a-z.]{2,6}$|^com\.google\./, "google"], [/(^|\.)bing\.com$/, "bing"], [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/^(t\.co|x\.com|twitter\.com)$/, "x"], [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"], [/(^|\.)(telegram\.org|t\.me)$/, "telegram"],
];
const same: Record<string, string> = { ig: "instagram", insta: "instagram", wa: "whatsapp", fb: "facebook", yt: "youtube", twitter: "x", tg: "telegram", newsletter: "email" };
/** A short plain word: "Diwali Offer!" becomes "diwali-offer" */
export const slug = (v: unknown, most = 40) => (typeof v === "string" ? v.toLowerCase().normalize("NFKD").replace(/[^a-z0-9.]+/g, "-").replace(/^[-.]+|[-.]+$/g, "").slice(0, most) : "");

/** What brought them: the name in the link itself, a friend's code, or the website they came from */
export function sourceOf(o: { utm?: unknown; friend?: unknown; host?: unknown }): string {
  const named = slug(o.utm);
  if (named) return Object.hasOwn(same, named) ? same[named] : named;
  if (o.friend) return FRIEND;
  const host = typeof o.host === "string" ? o.host.toLowerCase().replace(/^www\./, "").slice(0, 80) : "";
  if (!/^[a-z0-9.-]+$/.test(host)) return DIRECT;
  return hosts.find(([r]) => r.test(host))?.[1] ?? host;
}
