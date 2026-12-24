/**
 * EMAILS the website sends by itself. Edited in the admin under "Emails".
 *
 * {name}, {coach}, {day}, {time}, {deposit} and {valid} are filled in. `text: ""`
 * means the words come from src/content/reminders.ts, which the booking page shows
 * too. Hindi and Gujarati: src/i18n/words/email.ts. Sending: src/server/mail.ts
 */
import { live } from "@/lib/live";

export type EmailId = "received" | "booked" | "changed" | "cancelled" | "day" | "hour" | "message" | "invite" | "password" | "confirm" | "changed-password" | "review-call" | "review-later";
export type EmailWords = { id: EmailId; when: string; subject: string; text: string; button: string };

export const emails: EmailWords[] = live("emails", [
  { id: "received", when: "Someone sends the booking form", subject: "We have your form", text: "Hi {name}, thank you. We have your answers and are holding your time. {coach} will message you about the {deposit} deposit, and your call is confirmed once it is paid.", button: "" },
  { id: "booked", when: "The deposit is paid and the Meet link is saved", subject: "Your call is booked", text: "", button: "Join on Google Meet" },
  { id: "changed", when: "You change the time or the link of a booked call", subject: "Your call has changed", text: "Hi {name}, there is a change to your call with {coach}. These are the new details.", button: "Join on Google Meet" },
  { id: "cancelled", when: "You cancel a call", subject: "Your call is cancelled", text: "Hi {name}, your call with {coach} is cancelled. Reply to this email if you have a question or want another time.", button: "" },
  { id: "day", when: "The day before a call", subject: "Your call is tomorrow", text: "", button: "Join on Google Meet" },
  { id: "hour", when: "An hour before a call", subject: "Your call starts soon", text: "", button: "Join on Google Meet" },
  { id: "message", when: "You write to a client who has an account", subject: "You have a new message from {coach}", text: "Hi {name}, {coach} sent you a message. Open your dashboard to read it and reply.", button: "Read the message" },
  { id: "invite", when: "You invite a client by email", subject: "Your private link", text: "Hi {name}, {coach} has set up your Body Evolution account. Your plan and messages are inside. This link is only for you. It works once, for {valid}.", button: "Open my account" },
  { id: "password", when: "Someone forgot their password", subject: "Set a new password", text: "Hi {name}, use this button to set a new password. It works once, for {valid}. If you did not ask for this, ignore this email. Your password stays the same.", button: "Set a new password" },
  { id: "confirm", when: "Someone signs up", subject: "Confirm your email address", text: "Hi {name}, welcome to Body Evolution. Please confirm that this email address is yours. If you did not make an account, ignore this email.", button: "Confirm my email" },
  { id: "changed-password", when: "A client's password was changed", subject: "Your password was changed", text: "Hi {name}, the password of your Body Evolution account was just changed. If this was you, there is nothing to do. If it was not, set a new password now.", button: "Set a new password" },
  { id: "review-call", when: "Three days after a call", subject: "How was your call?", text: "Hi {name}, thank you for talking to {coach}. Would you write a few words about your call? It takes a minute, and it helps people who are still deciding. Good or bad, please be honest. We ask about this only once.", button: "Write a review" },
  { id: "review-later", when: "Four weeks after someone buys a program or membership", subject: "How is it going?", text: "Hi {name}, you have had a few weeks with your program. Would you tell others how it is going? Good or bad, please be honest. We ask about this only once.", button: "Write a review" },
], { every: "id" });
