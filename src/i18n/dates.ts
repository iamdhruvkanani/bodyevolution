import type { Lang } from "@/i18n/config";

const locales = { en: "en-IN", hi: "hi-IN", gu: "gu-IN" } as const;
const cache = new Map<string, Intl.DateTimeFormat>();

/** A date in the reader's language, with ordinary digits. India time unless told otherwise. */
export function formatDate(at: Date | number, lang: Lang, options: Intl.DateTimeFormatOptions, zone: string | undefined = "Asia/Kolkata") {
  const key = `${lang}${zone}${JSON.stringify(options)}`;
  let f = cache.get(key);
  if (!f) cache.set(key, (f = new Intl.DateTimeFormat(`${locales[lang]}-u-nu-latn`, { ...options, timeZone: zone })));
  return f.format(at).replace(/\u202f/g, " ");
}
export const longDay = (at: Date | number, lang: Lang, zone?: string) => formatDate(at, lang, { weekday: "long", day: "numeric", month: "long" }, zone);

/** Part of the day, the way people say it: before noon, afternoon, evening, night */
const parts = { hi: ["सुबह", "दोपहर", "शाम", "रात"], gu: ["સવારે", "બપોરે", "સાંજે", "રાત્રે"] };

/** "8:00 am", "सुबह 8:00 बजे", "સવારે 8:00 વાગ્યે" */
export function clock(at: Date | number, lang: Lang, zone?: string) {
  const english = formatDate(at, "en", { hour: "numeric", minute: "2-digit", hour12: true }, zone);
  if (lang === "en") return english;
  const hour = Number(formatDate(at, "en", { hour: "2-digit", hourCycle: "h23" }, zone));
  const part = parts[lang][hour < 4 || hour >= 20 ? 3 : hour < 12 ? 0 : hour < 16 ? 1 : 2];
  return `${part} ${english.split(" ")[0]} ${lang === "hi" ? "बजे" : "વાગ્યે"}`;
}
