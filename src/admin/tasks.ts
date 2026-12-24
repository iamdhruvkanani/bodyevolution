import type { Task } from "@/admin/types";
import { addDays } from "@/admin/range";

export const repeats: [Task["repeat"], string][] = [["", "Once"], ["day", "Every day"], ["week", "Every week"], ["month", "Every month"]];
/** The same day n months on, or the last day of a shorter month */
const months = (d: string, n: number) => {
  const [y, m, day] = d.split("-").map(Number), last = new Date(Date.UTC(y, m - 1 + n + 1, 0));
  return `${last.toISOString().slice(0, 8)}${String(Math.min(day, last.getUTCDate())).padStart(2, "0")}`;
};
/** When a task that repeats comes back: the first of its dates after today, and after the one just done */
export function nextDue(t: Pick<Task, "start" | "due" | "repeat">, today: string) {
  const after = t.due > today ? t.due : today, from = t.start || t.due || today;
  if (t.repeat === "month") for (let n = 1; ; n++) { const d = months(from, n); if (d > after) return d; }
  const step = t.repeat === "week" ? 7 : 1, gap = Math.round((Date.parse(after) - Date.parse(from)) / 86_400_000);
  return addDays(from, (Math.floor(gap / step) + 1) * step);
}
