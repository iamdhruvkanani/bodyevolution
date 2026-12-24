/**
 * REMINDERS: the messages a client gets around a consultation.
 *
 * {name}, {day}, {time} and {coach} are filled in. `hoursBefore: null` goes out
 * as soon as the deposit is paid. The booking page shows these exact words, so
 * people know what to expect.
 *
 * By email they go by themselves (src/server/notify.ts, docs/EMAIL.md). By
 * WhatsApp the coach presses send: doing that by itself needs WhatsApp's Business
 * Platform, where each message below must be approved as a template first.
 * They may only go to people who picked that way of being reminded.
 */
import { live } from "@/lib/live";
export type Reminder = { id: string; hoursBefore: number | null; when: string; text: string };

export const reminders: Reminder[] = live("reminders", [
  { id: "booked", hoursBefore: null, when: "Right away", text: "Hi {name}, you are booked with {coach} on {day} at {time}. Your Google Meet link is in this message." },
  { id: "day", hoursBefore: 24, when: "The day before", text: "Hi {name}, your call with {coach} is tomorrow at {time}. Keep any blood reports and your questions handy. Need to move it? Reply here." },
  { id: "hour", hoursBefore: 1, when: "An hour before", text: "Hi {name}, your call with {coach} starts at {time}. Tap the Google Meet link to join." },
]);
