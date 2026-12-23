import type { Dict } from "@/i18n/config";

/**
 * Finds the translation of a piece of English text. Tries, in order:
 *  1. the text itself,
 *  2. its pattern, with every number as #: "6 of 6 programs" is looked up as "# of # programs"
 *     (a translation may use {1}, {2} to put the numbers in another order),
 *  3. a list, part by part: "Beginner, 6 weeks, at home",
 *  4. word by word, only when every word is known: "Monday, 21 December".
 * Anything else stays in English.
 */
const NUMBER = /₹?\d(?:[\d,]*\d)?(?:\.\d+)?/g;
const LETTERS = /[A-Za-z]/;

export const hasWords = (s: string) => LETTERS.test(s);
export const patternOf = (s: string) => s.replace(NUMBER, "#");

const missed: Set<string> | null = process.env.NEXT_PUBLIC_I18N_DEBUG ? new Set() : null;
if (missed) (globalThis as { __i18nMissed?: Set<string> }).__i18nMissed = missed;

function find(text: string, dict: Dict): string | undefined {
  if (!hasWords(text)) return text;
  if (dict[text] !== undefined) return dict[text];
  const found = dict[patternOf(text)];
  if (found === undefined) return undefined;
  const numbers = text.match(NUMBER) ?? [];
  let next = 0;
  return found.replace(/\{(\d)\}|#/g, (_, n?: string) => numbers[n ? Number(n) - 1 : next++] ?? "");
}

export function translate(raw: string, dict: Dict | null): string {
  if (!dict || !hasWords(raw)) return raw;
  const text = raw.trim().replace(/\s+/g, " ");
  const keep = (done: string) => `${raw.match(/^\s*/)![0]}${done}${raw.match(/\s*$/)![0]}`;

  const whole = find(text, dict);
  if (whole !== undefined) return keep(whole);

  const parts = text.split(", ");
  if (parts.length > 1) {
    const done = parts.map((p) => find(p, dict));
    if (done.every((d) => d !== undefined)) return keep(done.join(", "));
  }
  if (text.length < 40) {
    const words = text.match(/[A-Za-z]+/g) ?? [];
    if (words.every((w) => dict[w] !== undefined)) return keep(text.replace(/[A-Za-z]+/g, (w) => dict[w]));
  }
  missed?.add(text);
  return raw;
}

/** Fill named gaps: fill("Good morning, {name}.", { name }) */
export const fill = (s: string, values: Record<string, string | number>) => s.replace(/\{([a-z]+)\}/g, (all, k: string) => (k in values ? String(values[k]) : all));
