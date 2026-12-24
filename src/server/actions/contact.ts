"use server";

import { isEmail } from "@/lib/booking";
import { tooMany, visitor } from "@/server/auth";
import { mailOn } from "@/server/mail";
import { visitorWrote } from "@/server/notify";
import { loadSiteNow } from "@/server/site";

export type Sent = { ok: true } | { ok: false; error: string; field?: "email" | "text" };
const HOUR = 60 * 60_000, FAILED = "That did not send. Please try again later.", SLOW = "Too many messages. Please wait an hour.";
const line = (v: unknown, most: number) => (typeof v === "string" ? v.replace(/[\p{Cc}\p{Cf}]+/gu, " ").trim().slice(0, most) : "");

/**
 * A message from the contact page, straight to your inbox. Open to anyone, so it is cut short and
 * rate limited, for one visitor and for everyone together (a mailbox may only send so many a day).
 * It is not stored on the website.
 */
export async function sendMessage(v: { name: string; email: string; topic: string; text: string; website: string }): Promise<Sent> {
  try {
    const email = line(v?.email, 200).toLowerCase(), text = typeof v?.text === "string" ? v.text.trim().slice(0, 1000) : "";
    if (!text) return { ok: false, field: "text", error: "Write a few words first." };
    if (!isEmail(email) || /[<>",;]/.test(email)) return { ok: false, field: "email", error: "Enter a valid email address." };
    if (v.website) return { ok: true }; // only programs that fill in every box see that one
    if (!mailOn()) return { ok: false, error: FAILED };
    if (await tooMany(`contact:${await visitor()}`, 5, HOUR)) return { ok: false, error: SLOW };
    if (await tooMany("contact:all", 40, HOUR)) return { ok: false, error: FAILED };
    await loadSiteNow();
    return (await visitorWrote({ name: line(v.name, 80), email, topic: line(v.topic, 60) || "Something else", text })) ? { ok: true } : { ok: false, error: FAILED };
  } catch (e) {
    console.error("Contact message failed:", e instanceof Error ? e.message : e);
    return { ok: false, error: FAILED };
  }
}
