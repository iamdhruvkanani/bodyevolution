import { consultation } from "@/content/booking";
import { reminders, type Reminder } from "@/content/reminders";
import { slotEnd } from "@/lib/slots";

/** Which reminders apply to a booking and when each goes out. Leaves out any whose time has already passed. */
export function reminderPlan(slot: string, now: number): (Reminder & { at: number })[] {
  return reminders.map((r) => ({ ...r, at: r.hoursBefore === null ? now : Date.parse(slot) - r.hoursBefore * 3_600_000 })).filter((r) => r.hoursBefore === null || r.at > now);
}

const stamp = (at: number) => new Date(at).toISOString().replace(/[-:]|\.\d{3}/g, "");

/** A calendar file that works in Apple, Google and Outlook calendars, with its own two alerts */
export function calendarFile(slot: string, title: string, note: string): string {
  const esc = (s: string) => s.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
  const alarm = (before: string) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, `TRIGGER:-${before}`, "END:VALARM"];
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Body Evolution//Consultation//EN", "BEGIN:VEVENT",
    `UID:${stamp(Date.parse(slot))}-consultation@bodyevolution`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(Date.parse(slot))}`, `DTEND:${stamp(slotEnd(slot))}`,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(note)}`, `LOCATION:${consultation.where}`,
    ...alarm("P1D"), ...alarm("PT1H"), "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export const googleCalendarLink = (slot: string, title: string, note: string) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${stamp(Date.parse(slot))}/${stamp(slotEnd(slot))}`, details: note, location: consultation.where })}`;
