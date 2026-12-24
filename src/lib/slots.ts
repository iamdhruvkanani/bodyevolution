/**
 * Which call times are open. Plain functions with no UI, so they are easy to
 * check. Hours: src/content/availability.ts
 *
 * A slot is stored as its exact moment, e.g. "2027-01-05T11:30:00.000Z", so it
 * means the same everywhere. India has one time zone and no clock changes, so
 * India time is always 5 hours 30 minutes ahead of that.
 */
import { availability as a } from "@/content/availability";

const MIN = 60_000;
const DAY = 24 * 60 * MIN;
const INDIA = 330 * MIN;
const names = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

/** India's date at a moment, as "2027-01-05" */
export const indiaDate = (at: number) => new Date(at + INDIA).toISOString().slice(0, 10);
const startOf = (date: string) => Date.parse(`${date}T00:00:00Z`) - INDIA;
const minutesOf = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

export type Day = { date: string; at: number; slots: string[] };

/** Every open time on one India date */
export function slotsOn(date: string, now: number): string[] {
  if (a.daysOff.includes(date)) return [];
  const midnight = startOf(date);
  const hours = a.weekly[names[new Date(`${date}T00:00:00Z`).getUTCDay()]];
  const out: string[] = [];
  for (const [from, to] of hours) {
    for (let m = minutesOf(from); m + a.callMinutes <= minutesOf(to); m += a.callMinutes + a.gapMinutes) {
      const at = midnight + m * MIN;
      const label = `${date} ${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      if (at >= now + a.noticeHours * 60 * MIN && !a.taken.includes(label)) out.push(new Date(at).toISOString());
    }
  }
  return out;
}

/** Whether people can book on this India date at all */
export const takesCalls = (date: string) => !a.daysOff.includes(date) && a.weekly[names[new Date(`${date}T00:00:00Z`).getUTCDay()]].length > 0;

/** Whole weeks, Monday to Sunday, covering every day that can be booked. Days outside that have no slots. */
export function calendar(now: number): Day[] {
  const today = startOf(indiaDate(now));
  const weekday = (new Date(today + INDIA).getUTCDay() + 6) % 7; // Monday = 0
  const last = today + a.daysAhead * DAY;
  const days: Day[] = [];
  for (let at = today - weekday * DAY; at <= last || days.length % 7 !== 0; at += DAY) {
    const date = indiaDate(at);
    days.push({ date, at, slots: at >= today && at <= last ? slotsOn(date, now) : [] });
  }
  // Skip leading weeks with nothing left in them
  while (days.length > 7 && days.slice(0, 7).every((d) => d.slots.length === 0)) days.splice(0, 7);
  return days;
}

/** Is this still a time someone can book? Checked again when they continue and when they pay. */
export function isOpenSlot(slot: string, now: number): boolean {
  const at = Date.parse(slot);
  if (!Number.isFinite(at) || at > now + (a.daysAhead + 1) * DAY) return false;
  return slotsOn(indiaDate(at), now).includes(slot);
}

export type Part = "Morning" | "Afternoon" | "Evening";
export const partOfDay = (slot: string): Part => {
  const h = new Date(Date.parse(slot) + INDIA).getUTCHours();
  return h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening";
};
export const slotEnd = (slot: string) => Date.parse(slot) + a.callMinutes * MIN;
