import type { Dict, Lang } from "@/i18n/config";
import { phrases } from "@/i18n/phrases";

/** One line per phrase: [English, Hindi, Gujarati] */
export type Words = [en: string, hi: string, gu: string][];

const toDict = (lists: Words[], lang: Lang): Dict | null => (lang === "en" ? null : { ...Object.fromEntries(lists.flat().map(([en, hi, gu]) => [en, lang === "hi" ? hi : gu])), ...phrases[lang] });

/** Words for the public website */
export async function siteDict(lang: Lang) {
  if (lang === "en") return null;
  const { site } = await import("@/i18n/words");
  return toDict(site, lang);
}
/** Words for emails */
export async function mailDict(lang: Lang) {
  if (lang === "en") return null;
  const { site, app } = await import("@/i18n/words");
  return toDict([...site, ...app], lang);
}
/** Words for the client dashboard and sign-in */
export async function appDict(lang: Lang) {
  if (lang === "en") return null;
  const { app } = await import("@/i18n/words");
  return toDict(app, lang);
}
