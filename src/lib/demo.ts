/** Date helpers and "where is the client in a program" maths for the dashboard preview. Pure functions. */
const DAY = 86_400_000;

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(startOfDay(d).getTime() + n * DAY);
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** 0 = Monday ... 6 = Sunday */
export const weekdayIndex = (d: Date) => (d.getDay() + 6) % 7;
export const mondayOf = (d: Date) => addDays(d, -weekdayIndex(d));
export const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) => d.toLocaleDateString("en-IN", opts);

/** Calendar-aligned weeks: week 1 is the Monday-to-Sunday week the program was started in. */
export function currentWeek(startedDaysAgo: number, totalWeeks: number, now: Date) {
  const start = addDays(now, -startedDaysAgo);
  const w = Math.floor((mondayOf(now).getTime() - mondayOf(start).getTime()) / (7 * DAY)) + 1;
  return Math.min(totalWeeks, Math.max(1, w));
}

/** The calendar date of a program's week and weekday (0 = Monday) */
export function sessionDate(startedDaysAgo: number, week: number, day: number, now: Date) {
  const start = addDays(now, -startedDaysAgo);
  return addDays(mondayOf(start), (week - 1) * 7 + day);
}

export const doneKey = (programId: string, week: number, day: number) => `${programId}|${week}|${day}`;
export const mealKey = (planId: string, date: string, time: string) => `${planId}|${date}|${time}`;
