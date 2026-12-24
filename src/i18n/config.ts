/**
 * LANGUAGES. English lives at the normal addresses (/about), Hindi at /hi/about
 * and Gujarati at /gu/about. How it works and how to edit words: docs/LANGUAGES.md
 */
export const languages = [
  { id: "en", label: "English", short: "EN", locale: "en_IN" },
  { id: "hi", label: "हिन्दी", short: "हि", locale: "hi_IN" },
  { id: "gu", label: "ગુજરાતી", short: "ગુ", locale: "gu_IN" },
] as const;

export type Lang = (typeof languages)[number]["id"];
export type OtherLang = Exclude<Lang, "en">;
/** English text (or a pattern with # for numbers) to its translation */
export type Dict = Record<string, string>;

export const otherLangs: OtherLang[] = ["hi", "gu"];
export const isOtherLang = (v: string): v is OtherLang => (otherLangs as string[]).includes(v);

/** Private and internal pages have one address; they follow the visitor's saved language instead */
const single = /^\/(dashboard|login|signup|join|forgot|reset|confirm|review|design|diet-plans)(\/|$|\?|#)/;

/** "/hi/about" → { lang: "hi", path: "/about" } */
export function splitLang(pathname: string): { lang: Lang; path: string } {
  const [, first = "", ...rest] = pathname.split("/");
  return isOtherLang(first) ? { lang: first, path: `/${rest.join("/")}` } : { lang: "en", path: pathname };
}

/** The address of a page in a language. Leaves outside links, #anchors and single-address pages alone. */
export function localPath(href: string, lang: Lang): string {
  if (lang === "en" || !href.startsWith("/") || single.test(href)) return href;
  if (href === "/" || href.startsWith("/#") || href.startsWith("/?")) return `/${lang}${href.slice(1)}`;
  return `/${lang}${href}`;
}

/** For a page's metadata: its own address plus the same page in the other languages, so Google links them */
export const alternatesFor = (path: string, lang: Lang = "en") => ({
  canonical: localPath(path, lang),
  languages: { en: path, hi: localPath(path, "hi"), gu: localPath(path, "gu"), "x-default": path },
});
