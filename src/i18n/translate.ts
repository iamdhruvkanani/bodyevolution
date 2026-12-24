import type { Dict } from "@/i18n/config";
import { phrases } from "@/i18n/phrases";

/**
 * Finds the translation of a piece of English text. Tries, in order:
 *  1. the text itself,
 *  2. its pattern, with every number as #: "6 of 6 programs" is looked up as "# of # programs"
 *     (a translation may use {1}, {2} to put the numbers in another order),
 *  3. a list, part by part: "Beginner, 6 weeks, at home",
 *  4. sentence by sentence: "You need a gym. Warm up first."
 *  5. word by word, only when every word is known: "Monday, 21 December".
 * Anything else stays in English.
 */
const NUMBER = /₹?\d(?:[\d,]*\d)?(?:\.\d+)?/g;
const LETTERS = /[A-Za-z]/;
/** Already in Hindi or Gujarati, such as a date or a sentence made with useT() */
const DONE = /[\u0900-\u097f\u0a80-\u0aff]/;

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

/** English, with any wording changed in the admin: the whole text, else sentence by sentence and part by part */
function english(raw: string): string {
  const edits = phrases.en;
  if (Object.keys(edits).length === 0 || !hasWords(raw)) return raw;
  const text = raw.trim().replace(/\s+/g, " ");
  const part = (s: string) => find(s, edits) ?? s.split(", ").map((p) => find(p, edits) ?? p).join(", ");
  const done = find(text, edits) ?? text.split(/(?<=[.?!]) (?=[A-Z₹\d])/).map(part).join(" ");
  return done === text ? raw : `${raw.match(/^\s*/)![0]}${done}${raw.match(/\s*$/)![0]}`;
}

export function translate(raw: string, dict: Dict | null): string {
  if (!dict) return english(raw);
  if (!hasWords(raw) || DONE.test(raw)) return raw;
  const text = raw.trim().replace(/\s+/g, " ");
  const keep = (done: string) => `${raw.match(/^\s*/)![0]}${done}${raw.match(/\s*$/)![0]}`;

  const whole = find(text, dict);
  if (whole !== undefined) return keep(whole);

  const known = (s: string) => {
    const words = s.length < 40 ? s.match(/[A-Za-z]+/g) : null;
    return words?.every((w) => dict[w] !== undefined) ? s.replace(/[A-Za-z]+/g, (w) => dict[w]) : undefined;
  };
  const list = (s: string) => {
    const done = s.split(", ").map((p) => find(p, dict) ?? known(p));
    return done.every((d) => d !== undefined) ? done.join(", ") : undefined;
  };
  const listed = list(text);
  if (listed !== undefined) return keep(listed);

  const sentences = text.split(/(?<=[.?!]) (?=[A-Z₹\d])/);
  if (sentences.length > 1) {
    const done = sentences.map((s) => find(s, dict) ?? list(s));
    if (done.every((d) => d !== undefined)) return keep(done.join(" "));
  }
  missed?.add(text);
  return raw;
}

/** Fill named gaps: fill("Good morning, {name}.", { name }) */
export const fill = (s: string, values: Record<string, string | number>) => s.replace(/\{([a-z]+)\}/g, (all, k: string) => (k in values ? String(values[k]) : all));
