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
export const clock = (at: Date | number, lang: Lang, zone?: string) => formatDate(at, lang, { hour: "numeric", minute: "2-digit", hour12: true }, zone);
