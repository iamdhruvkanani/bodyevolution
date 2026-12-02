import { owned } from "@/content/demo-client";
import { programs, type Program } from "@/content/programs";
import { dayKey, mondayOf } from "@/lib/demo";

export const programById = (id: string) => programs.find((p) => p.id === id);
export const sessionsPerWeek = (p: Program) => p.week.filter(Boolean).length;
export const totalSessions = (p: Program) => sessionsPerWeek(p) * p.weeks;
export const doneCount = (p: Program, done: string[]) => done.filter((k) => k.startsWith(`${p.id}|`)).length;
/** Days since the client started a program (0 = not started: shown from week 1) */
export const startedAgo = (id: string) => owned.programs.find((o) => o.id === id)?.startedDaysAgo ?? 0;
export const weekKey = (now: Date) => dayKey(mondayOf(now));
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const greeting = (hour: number) => (hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening");
