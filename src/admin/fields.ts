/**
 * The building blocks of the website editor. src/admin/screens.ts describes each
 * piece of content with these; the form is drawn from that description, and the
 * server checks every save against the same one (clean, below).
 */
type Base = { name: string; label: string; hint?: string; /** Sits beside the next one on wide screens */ half?: boolean };
export type Field =
  | (Base & { type: "text"; long?: boolean; max?: number; required?: boolean; /** Not shown to visitors as words, so never needs translating */ plain?: boolean; placeholder?: string })
  | (Base & { type: "number"; min: number; max: number; unit?: string; optional?: boolean })
  | (Base & { type: "toggle" })
  | (Base & { type: "pick"; options: [id: string, label: string][]; optional?: boolean })
  | (Base & { type: "picks"; options: [id: string, label: string][]; min?: number; max?: number })
  | (Base & { type: "photo"; required?: boolean; /** The field that holds which part stays in view */ focus?: string })
  | (Base & { type: "link" })
  | (Base & { type: "date" })
  | (Base & { type: "group"; fields: Field[] })
  | (Base & { type: "lines"; add: string; min?: number; max?: number; long?: boolean })
  | (Base & { type: "week" })
  | (Base & { type: "pairs"; heads: [string, string]; add: string; plain?: boolean })
  | (Base & ListOf);

export type ListOf = {
  type: "list";
  fields: Field[];
  add?: string;
  /** Which field names an entry in the closed row */
  title: string;
  /** Values kept from the saved entry but not shown (ids, internal settings) */
  keep?: string[];
  /** Entries the website cannot work without */
  locked?: string[];
  /** Like locked, for entries that may sit in any of several lists: checked in src/server/content.ts */
  protect?: string[];
  /** The name of the id, made from the title when an entry is added */
  id?: string;
  make?: Record<string, unknown>;
  max?: number;
  /** Different kinds of entry in one list: which fields each kind has */
  kinds?: { is: string; label: string; fields: Field[] }[];
};

export const FOCUS = /^\d{1,3}% \d{1,3}%$/;
const PHOTO = /^\/(images\/[\w/-]+\.(jpe?g|png|webp|avif)|media\/[a-z0-9]{16,40}\.webp)$/i;
const LINK = /^(https:\/\/[^\s]+|\/(?!\/)[^\s]*|#[^\s]*)$/;
export const isPhoto = (v: unknown): v is string => typeof v === "string" && PHOTO.test(v);
export const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item";

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").slice(0, max).trim() : "");
/** Spaces around "Change your " matter where a sentence is in parts, so single-line text keeps them */
const words = (v: unknown, max: number, long?: boolean) => (typeof v === "string" ? (long ? v.replace(/\r\n/g, "\n").trim() : v.replace(/\s+/g, " ")).slice(0, max) : "");

export type Problems = { at: string; message: string }[];

function one(f: Field, given: unknown, at: string, bad: Problems): unknown {
  const no = (message: string) => void bad.push({ at, message: `${f.label}: ${message}` });
  switch (f.type) {
    case "text": {
      const v = words(given, f.max ?? (f.long ? 4000 : 300), f.long);
      if (f.required && !v.trim()) no("please fill this in.");
      return v;
    }
    case "number": {
      if (f.optional && (given === "" || given === null || given === undefined)) return undefined;
      const v = typeof given === "number" ? given : Number(given === "" || given === null || given === undefined ? NaN : given);
      if (!Number.isFinite(v) || v < f.min || v > f.max) no(`enter ${f.min} to ${f.max.toLocaleString("en-IN")}.`);
      return Number.isFinite(v) ? v : 0;
    }
    case "toggle":
      return given === true;
    case "pick": {
      if (f.options.some(([id]) => id === given)) return given;
      if (!f.optional) no("pick one.");
      return undefined;
    }
    case "picks": {
      const v = Array.isArray(given) ? f.options.map(([id]) => id).filter((id) => given.includes(id)) : [];
      if (v.length < (f.min ?? 0)) no(`pick at least ${f.min}.`);
      if (f.max && v.length > f.max) no(`pick up to ${f.max}.`);
      return v;
    }
    case "photo": {
      if (isPhoto(given)) return given;
      if (given) no("choose the photo again.");
      else if (f.required) no("choose a photo.");
      return undefined;
    }
    case "link": {
      const v = str(given, 500);
      if (v && !LINK.test(v)) no("use an address that starts with https:// or /.");
      return v;
    }
    case "date": {
      const v = str(given, 10);
      if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) no("pick a date.");
      return v;
    }
    case "group":
      return fields(f.fields, given, at, bad);
    case "lines": {
      const v = (Array.isArray(given) ? given : []).map((x) => words(x, 1000, f.long).trim()).filter(Boolean).slice(0, f.max ?? 60);
      if (v.length < (f.min ?? 0)) no(`add at least ${f.min}.`);
      return v;
    }
    case "week": {
      const v = Array.from({ length: 7 }, (_, i) => (Array.isArray(given) ? words(given[i], 60).trim() || null : null));
      if (!v.some(Boolean)) no("add at least one session.");
      return v;
    }
    case "pairs":
      return (Array.isArray(given) ? given : []).map((p) => (Array.isArray(p) ? [words(p[0], 200).trim(), words(p[1], 400).trim()] : ["", ""])).filter(([a, b]) => a && b).slice(0, 40);
    case "list":
      return list(f, given, at, bad);
  }
}

export function fields(all: Field[], given: unknown, at = "", bad: Problems = []): Obj {
  const from = obj(given);
  const out: Obj = {};
  for (const f of all) {
    const v = one(f, from[f.name], at ? `${at}.${f.name}` : f.name, bad);
    if (v !== undefined) out[f.name] = v;
    if (f.type === "photo" && f.focus) {
      const focus = from[f.focus];
      if (typeof focus === "string" && FOCUS.test(focus)) out[f.focus] = focus;
    }
  }
  return out;
}

export function list(f: ListOf, given: unknown, at = "", bad: Problems = []): Obj[] {
  const id = f.id ?? "id";
  const seen = new Set<string>();
  const rows = (Array.isArray(given) ? given : []).slice(0, f.max ?? 100).map((g, i) => {
    const from = obj(g);
    const kind = f.kinds?.find((k) => k.is in from);
    const out = fields(kind?.fields ?? f.fields, from, `${at}${at ? "." : ""}${i}`, bad);
    for (const k of f.keep ?? []) if (from[k] !== undefined && JSON.stringify(from[k]).length < 4000) out[k] = from[k];
    if (!f.kinds) {
      const old = from[id];
      let made = typeof old === "string" && /^[\w-]{1,80}$/.test(old) ? old : slug(String(out[f.title] ?? ""));
      for (let n = 2; seen.has(made); n++) made = `${made.replace(/-\d+$/, "")}-${n}`;
      seen.add(made);
      if (f.id !== "") out[id] = made;
    }
    return out;
  });
  for (const l of f.locked ?? []) if (!seen.has(l)) bad.push({ at, message: `The website needs "${l}", so it cannot be removed.` });
  return rows;
}

/** Every piece of visitor-facing text in some content, to see what still needs a translation */
export function textsIn(all: Field[], value: unknown): string[] {
  const from = obj(value);
  return all.flatMap((f): string[] => {
    const v = from[f.name];
    if (v === undefined || v === null) return [];
    if (f.type === "text") return f.plain || f.name.startsWith("photo") ? [] : [v as string];
    if (f.type === "lines" || f.type === "week") return (v as (string | null)[]).filter((x): x is string => !!x);
    if (f.type === "pairs") return f.plain ? [] : (v as string[][]).flat();
    if (f.type === "group") return textsIn(f.fields, v);
    if (f.type === "list") return (v as Obj[]).flatMap((x) => textsIn(f.kinds?.find((k) => k.is in x)?.fields ?? f.fields, x));
    return [];
  });
}
