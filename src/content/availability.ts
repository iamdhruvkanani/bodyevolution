/**
 * WHEN THE COACH TAKES CALLS. The booking form offers exactly these times.
 *
 * SAMPLE HOURS until `confirmed` is true: these are examples, not Yash's real
 * hours. Change them, then set confirmed to true to remove the note on the form.
 *
 * All times are India time, 24-hour. A day with [] has no calls.
 */
import { live } from "@/lib/live";
export const availability = live("availability", {
  confirmed: false,
  /** Length of a call, and the gap kept free after it, in minutes */
  callMinutes: 45,
  gapMinutes: 15,
  /** Earliest a call can be booked, in hours from now */
  noticeHours: 24,
  /** How far ahead people can book, in days */
  daysAhead: 21,
  weekly: {
    mon: [["07:00", "10:00"], ["17:00", "20:00"]],
    tue: [["07:00", "10:00"], ["17:00", "20:00"]],
    wed: [["07:00", "10:00"], ["17:00", "20:00"]],
    thu: [["07:00", "10:00"], ["17:00", "20:00"]],
    fri: [["07:00", "10:00"], ["17:00", "20:00"]],
    sat: [["09:00", "13:00"]],
    sun: [],
  } as Record<"mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun", [from: string, to: string][]>,
  /** Holidays: no calls on these dates, e.g. "2027-01-14" */
  daysOff: [] as string[],
  /** Times already taken, e.g. "2027-01-05 17:00". The server fills this once bookings are saved. */
  taken: [] as string[],
});
