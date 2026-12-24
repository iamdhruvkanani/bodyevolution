import { programs, type Program } from "@/content/programs";
import { dayKey, mondayOf, startOfDay } from "@/lib/demo";

export const programById = (id: string) => programs.find((p) => p.id === id);
export const sessionsPerWeek = (p: Program) => p.week.filter(Boolean).length;
export const totalSessions = (p: Program) => sessionsPerWeek(p) * p.weeks;
export const doneCount = (p: Program, done: string[]) => done.filter((k) => k.startsWith(`${p.id}|`)).length;
/** Days since "2027-01-05" (0 = not started: shown from week 1) */
export const daysSince = (started: string, now: Date) => {
  if (!started) return 0;
  const [y, m, d] = started.split("-").map(Number);
  return Math.max(0, Math.round((startOfDay(now).getTime() - new Date(y, m - 1, d).getTime()) / 86_400_000));
};
export const startedAgo = (programs: { id: string; started: string }[], id: string, now: Date) => daysSince(programs.find((o) => o.id === id)?.started ?? "", now);
export const weekKey = (now: Date) => dayKey(mondayOf(now));
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const greeting = (hour: number) => (hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");
/** The program being followed now comes first: the one started last */
export const leadFirst = <T extends { started: string }>(own: T[]) => [...own].sort((a, b) => b.started.localeCompare(a.started));
