/**
 * The consultation form's rules: plain functions with no UI, so they are easy
 * to check. The questions are in src/content/booking.ts.
 */
import { steps, type Question, type Step } from "@/content/booking";
import type { Lang } from "@/i18n/config";
import { clock, longDay } from "@/i18n/dates";
import { isOpenSlot } from "@/lib/slots";

export type Answer = string | string[];
export type Answers = Record<string, Answer>;
export type Errors = Record<string, string>;

const list = (a: Answer | undefined): string[] => (a === undefined || a === "" ? [] : Array.isArray(a) ? a : [a]);

/** Indian mobile: optional +91 or 0, then 10 digits starting 6 to 9 */
export const mobileDigits = (v: string) => v.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
export const isMobile = (v: string) => /^[6-9]\d{9}$/.test(mobileDigits(v));
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Is this question being asked, given the answers so far? */
export const isAsked = (q: Question, answers: Answers) => !q.showIf || list(answers[q.showIf.id]).some((v) => q.showIf!.is.includes(v));

/** The message for one question, or null when it is fine */
export function check(q: Question, answers: Answers): string | null {
  const given = list(answers[q.id]).map((v) => v.trim()).filter(Boolean);
  if (given.length === 0) {
    if (!q.required) return null;
    if (q.type === "slot") return "Pick a time to continue.";
    if (q.type === "one") return "Pick one to continue.";
    if (q.type === "many") return "Pick at least one to continue.";
    return "Please fill this in.";
  }
  const v = given[0];
  if (q.type === "slot" && v !== "other" && !isOpenSlot(v, Date.now())) return "That time has just gone. Please pick another.";
  if (q.type === "email" && !isEmail(v)) return "Enter a valid email address.";
  if (q.type === "mobile" && !isMobile(v)) return "Enter a 10-digit Indian mobile number.";
  if (q.type === "number") {
    const n = Number(v);
    const { min = 0, max = Infinity } = q;
    if (!Number.isFinite(n) || n < min || n > max) return `Enter ${min} to ${max} ${q.unit ?? ""}.`.replace(" .", ".");
  }
  return null;
}

export function checkStep(step: Step, answers: Answers): Errors {
  const errors: Errors = {};
  for (const q of step.questions) {
    const message = isAsked(q, answers) ? check(q, answers) : null;
    if (message) errors[q.id] = message;
  }
  return errors;
}

/** Index of the first step that still needs something, or -1 when every step is complete */
export const firstIncomplete = (answers: Answers) => steps.findIndex((s) => Object.keys(checkStep(s, answers)).length > 0);

/** An answer in words, for the review page. Empty string when it was skipped. */
export function readable(q: Question, answers: Answers, lang: Lang = "en"): string {
  const given = list(answers[q.id]);
  if (q.type === "slot") return !given[0] ? "" : given[0] === "other" ? "Another time" : `${longDay(Date.parse(given[0]), lang)}, ${clock(Date.parse(given[0]), lang)}`;
  if (q.options) return given.map((id) => q.options!.find((o) => o.id === id)?.label ?? id).join(", ");
  const v = (given[0] ?? "").trim();
  if (!v) return "";
  if (q.type === "mobile") return `+91 ${mobileDigits(v)}`;
  return q.unit ? `${v} ${q.unit}` : v;
}

/** Only what was asked and answered, so hidden questions never travel with a booking */
export const cleanAnswers = (answers: Answers): Answers =>
  Object.fromEntries(steps.flatMap((s) => s.questions).filter((q) => isAsked(q, answers) && list(answers[q.id]).length > 0).map((q) => [q.id, answers[q.id]]));

/**
 * What came of sending the form. "preview": nothing was sent, because booking forms
 * are not kept yet. "saved": it is in the admin and the time is held. "taken":
 * someone else just got that time.
 *
 * Sending happens in src/server/actions/booking.ts. TO CONNECT PAYMENT, make a
 * Razorpay order there for consultation.deposit after the form is saved, and mark
 * the booking as paid when Razorpay's signed webhook arrives. Then create the
 * Google Meet event and schedule reminderPlan() (src/lib/reminders.ts).
 */
export type BookingResult = { status: "preview" | "saved" | "taken"; at: number } | { status: "failed"; at: number; message: string };
export const notSent = (): BookingResult => ({ status: "preview", at: Date.now() });
