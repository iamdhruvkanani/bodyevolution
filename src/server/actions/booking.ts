"use server";

import { after } from "next/server";
import type { Booking, Client } from "@/admin/types";
import { features } from "@/config/features";
import { bookingConsents, consultation, steps } from "@/content/booking";
import { isOtherLang } from "@/i18n/config";
import { checkStep, cleanAnswers, mobileDigits, type Answers, type BookingResult } from "@/lib/booking";
import { log, newId, tooMany, visitor } from "@/server/auth";
import { getAccount } from "@/server/clients";
import { answerText, clientFor, freeSlot, holdSlot } from "@/server/business";
import { formArrived } from "@/server/notify";
import { loadSiteNow } from "@/server/site";
import { store } from "@/server/store";
import { cameFrom } from "@/server/visits";

/**
 * A consultation form sent from the website. Open to anyone, so nothing in it is
 * trusted: it is cut to the questions we ask, checked again and rate limited.
 * It only works while "Keep booking forms" is on (features.takeBookings).
 */
export async function sendBooking(given: Answers, agreed: string[], reads = "en"): Promise<BookingResult> {
  const at = Date.now();
  await loadSiteNow();
  if (!features.takeBookings) return { status: "preview", at };
  if (await tooMany(`book:${await visitor()}`, 6, 60 * 60_000)) return { status: "failed", at, message: "Too many tries. Please wait an hour, or message us." };

  // Keep only text answers to our own questions, and only choices we offer
  const raw: Answers = {};
  for (const q of steps.flatMap((s) => s.questions)) {
    const v = (given as Record<string, unknown> | null)?.[q.id];
    const list = (Array.isArray(v) ? v : [v]).filter((x): x is string => typeof x === "string").slice(0, 30).map((x) => x.slice(0, 2000));
    const ok = q.options ? list.filter((x) => q.options!.some((o) => o.id === x)) : list.slice(0, 1);
    if (ok.length) raw[q.id] = q.type === "many" ? ok : ok[0];
  }
  const answers = cleanAnswers(raw);
  const problem = steps.map((s) => Object.values(checkStep(s, answers))[0]).find(Boolean);
  if (problem) return { status: "failed", at, message: problem };
  if (!Array.isArray(agreed) || bookingConsents.some((c) => !agreed.includes(c.id))) return { status: "failed", at, message: "Please tick this to continue." };

  const id = newId(), picked = answerText(answers, "slot"), slot = picked === "other" ? "" : picked;
  if (slot && !(await holdSlot(slot, id))) return { status: "taken", at };
  try {
    const who = { name: answerText(answers, "name").slice(0, 80), email: answerText(answers, "email").toLowerCase(), mobile: mobileDigits(answerText(answers, "mobile")) };
    const goal = steps.flatMap((s) => s.questions).find((q) => q.id === "goal")?.options?.find((o) => o.id === answerText(answers, "goal"))?.label ?? "";
    const city = answerText(answers, "city").slice(0, 60), me = await getAccount(), from = await cameFrom(), lang = isOtherLang(String(reads)) ? (reads as "hi" | "gu") : ("en" as const);
    // Signed in: it is theirs, whatever email they typed. Their own gaps are filled in on the way.
    const own = me && (await store.change<Client>("client", me.client, (c) => (c?.account === me.id ? { ...c, mobile: c.mobile || who.mobile, city: c.city || city, goal: c.goal || goal } : undefined)));
    const client = own?.account === me?.id && own ? own : await clientFor({ ...who, city, goal });
    await store.change<Client>("client", client.id, (c) => (c && (c.lang !== lang || (!c.source && from.source)) ? { ...c, lang, source: c.source || from.source } : undefined));
    const booking: Booking = { id, createdAt: at, client: client.id, ...who, slot, wish: slot ? "" : answerText(answers, "other-time") || "Another time", state: "waiting", deposit: consultation.deposit, paid: false, order: "", meet: "", remind: [answers.remind ?? []].flat(), sent: [], answers, notes: "", from: "website", agreedAt: at, ...from };
    await store.put<Booking>("booking", id, booking);
    after(() => formArrived(booking));
    await log("Website", "New booking form");
    return { status: "saved", at };
  } catch (e) {
    if (slot) await freeSlot(slot, id);
    console.error("Booking form not saved:", e instanceof Error ? e.message : e);
    return { status: "failed", at, message: "That did not send. Please try again, or message us." };
  }
}
