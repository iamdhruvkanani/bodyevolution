import { formatDate } from "@/i18n/dates";

/** Date ranges for Reports. Dates are India dates written "2027-01-05"; both ends count. */
export type Span = { from: string; to: string };
export type Range = Span & { key: string; label: string; /** The time before it, for comparing */ was: Span };
export const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
export const daysIn = (s: Span) => Math.round((Date.parse(s.to) - Date.parse(s.from)) / 86_400_000) + 1;
const at = (d: string) => new Date(`${d}T12:00:00+05:30`);
export const shortDay = (d: string) => formatDate(at(d), "en", { day: "numeric", month: "short" });
export const fullDay = (d: string) => formatDate(at(d), "en", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
export const spanText = (s: Span) => (s.from === s.to ? fullDay(s.from) : `${shortDay(s.from)}${s.from.slice(0, 4) === s.to.slice(0, 4) ? "" : ` ${s.from.slice(0, 4)}`} to ${shortDay(s.to)} ${s.to.slice(0, 4)}`);

export const presets: [key: string, label: string][] = [["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["month", "This month"], ["last-month", "Last month"], ["365", "12 months"]];
const isDay = (v: unknown): v is string => typeof v === "string" && /^20\d\d-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;

export function rangeOf(q: { range?: unknown; from?: unknown; to?: unknown }, today: string): Range {
  const first = `${today.slice(0, 8)}01`, lastEnd = addDays(first, -1), lastFirst = `${lastEnd.slice(0, 8)}01`;
  if (q.range === "month") {
    const from = lastFirst, to = addDays(lastFirst, daysIn({ from: first, to: today }) - 1);
    return { key: "month", label: "This month", from: first, to: today, was: { from, to: to > lastEnd ? lastEnd : to } };
  }
  if (q.range === "last-month") {
    const end = addDays(lastFirst, -1);
    return { key: "last-month", label: "Last month", from: lastFirst, to: lastEnd, was: { from: `${end.slice(0, 8)}01`, to: end } };
  }
  const before = (from: string, n: number): Span => ({ from: addDays(from, -n), to: addDays(from, -1) });
  if (q.range === "custom" && isDay(q.from) && isDay(q.to)) {
    let [from, to] = q.from <= q.to ? [q.from, q.to] : [q.to, q.from];
    if (to > today) to = today;
    if (from > to) from = to;
    if (daysIn({ from, to }) > 1100) from = addDays(to, -1099);
    return { key: "custom", label: spanText({ from, to }), from, to, was: before(from, daysIn({ from, to })) };
  }
  const key = ["7", "90", "365"].includes(String(q.range)) ? String(q.range) : "30", n = Number(key), from = addDays(today, 1 - n);
  return { key, label: presets.find(([k]) => k === key)![1], from, to: today, was: before(from, n) };
}

export type Bucket = Span & { label: string; full: string };
/** Days for a short range, weeks for a longer one, then months */
export function buckets(r: Span): Bucket[] {
  const n = daysIn(r), out: Bucket[] = [];
  if (n <= 45) for (let d = r.from; d <= r.to; d = addDays(d, 1)) out.push({ from: d, to: d, label: shortDay(d), full: fullDay(d) });
  else if (n <= 200)
    // Counted back from the end, so the newest week is a whole one
    for (let to = r.to; to >= r.from; to = addDays(to, -7)) {
      const from = addDays(to, -6) < r.from ? r.from : addDays(to, -6);
      out.unshift({ from, to, label: shortDay(from), full: spanText({ from, to }) });
    }
  else
    for (let from = r.from; from <= r.to; ) {
      const next = `${addDays(`${from.slice(0, 8)}28`, 4).slice(0, 8)}01`, to = addDays(next, -1) > r.to ? r.to : addDays(next, -1);
      out.push({ from, to, label: formatDate(at(from), "en", { month: "short", ...(n > 400 && { year: "2-digit" }) }), full: spanText({ from, to }) });
      from = next;
    }
  return out;
}

/** One point of a chart: this time and the time before */
export type Point = { label: string; full: string; n: number; was: number; wasFull: string };
export function points(r: Range, perDay: Map<string, number>): Point[] {
  const shift = Math.round((Date.parse(r.from) - Date.parse(r.was.from)) / 86_400_000);
  const sum = (s: Span) => [...perDay].reduce((n, [d, x]) => (d >= s.from && d <= s.to ? n + x : n), 0);
  const all = buckets(r);
  return all.map((b, i) => {
    const last = i === all.length - 1, was = { from: addDays(b.from, -shift), to: last ? r.was.to : addDays(b.to, -shift) };
    if (was.from > r.was.to) return { label: b.label, full: b.full, n: sum(b), was: 0, wasFull: "" };
    if (was.to > r.was.to) was.to = r.was.to;
    return { label: b.label, full: b.full, n: sum(b), was: sum(was), wasFull: spanText(was) };
  });
}
export const within = (s: Span, d: string) => d >= s.from && d <= s.to;
