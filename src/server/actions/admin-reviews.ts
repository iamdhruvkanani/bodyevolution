"use server";

import { refresh } from "next/cache";
import type { Client, Result, Review } from "@/admin/types";
import { REVIEW_MAX } from "@/content/client-reviews";
import { act, Oops, text } from "@/server/act";
import { log, newId } from "@/server/auth";
import { editClient, reviewLink } from "@/server/clients";
import { mailOn } from "@/server/mail";
import { mailAsk, putOnWebsite, reviewThings, thingsFor } from "@/server/reviews";
import { loadSiteNow } from "@/server/site";
import { store } from "@/server/store";

/** What you do with reviews. A client's own words, stars and name are never changed here. */
async function edit(id: string, fn: (r: Review) => Review) {
  const r = await store.change<Review>("review", String(id), (o) => (o ? fn(o) : undefined));
  if (!r) throw new Oops("This review no longer exists.");
  await putOnWebsite();
  refresh();
  return r;
}
const name = (r: Review) => r.who || "A client";

export async function showReview(id: string): Promise<Result> {
  return act("business", async (me) => {
    const r = await edit(id, (o) => ({ ...o, state: "shown", why: undefined }));
    await log(me.name, `Put ${name(r)}'s review on the website`);
    return { note: r.sample ? "Saved. Samples never show on the website" : "On the website" };
  });
}
export async function hideReview(id: string, why: string): Promise<Result> {
  return act("business", async (me) => {
    const reason = text(why, 200);
    if (!reason) throw new Oops("Pick or write a reason.");
    const r = await edit(id, (o) => ({ ...o, state: "hidden", why: reason, pin: undefined }));
    await log(me.name, `Did not show ${name(r)}'s review: ${reason}`);
  });
}
export async function answerReview(id: string, words: string): Promise<Result> {
  return act("business", async (me) => {
    const reply = text(words, 600), r = await edit(id, (o) => ({ ...o, reply }));
    await log(me.name, reply ? `Answered ${name(r)}'s review` : `Took back the answer to ${name(r)}'s review`);
  });
}
export async function pinReview(id: string, on: boolean): Promise<Result> {
  return act("business", async () => void (await edit(id, (o) => ({ ...o, pin: on === true || undefined }))));
}
export async function deleteReview(id: string): Promise<Result> {
  return act("business", async (me) => {
    const r = await store.get<Review>("review", String(id));
    if (!r) return;
    await store.remove("review", r.id);
    await putOnWebsite();
    await log(me.name, `Deleted ${name(r)}'s review`);
    refresh();
  });
}

/** One you got somewhere else, such as on WhatsApp. Only these can be corrected later. */
export async function saveHandReview(id: string | null, v: { client: string; who: string; city: string; stars: number; text: string; about: string; via: string; agree: boolean }): Promise<Result> {
  return act("business", async (me) => {
    await loadSiteNow();
    const words = text(v.text, REVIEW_MAX), stars = Number(v.stars), thing = reviewThings().find((t) => t.about === v.about), via = text(v.via, 40);
    if (!words) throw new Oops("Write what they said.");
    if (![1, 2, 3, 4, 5].includes(stars)) throw new Oops("Pick how many stars they gave.");
    if (!thing) throw new Oops("Pick what it is about.");
    if (!via) throw new Oops("Pick where they sent it.");
    if (v.agree !== true) throw new Oops("Ask them first. Tick the box once they said yes.");
    const c = v.client ? await store.get<Client>("client", String(v.client)) : undefined;
    if (v.client && !c) throw new Oops("Pick a client from the list.");
    const next = { client: c?.id ?? "", who: text(v.who, 40), city: text(v.city, 40), stars, text: words, about: thing.about, what: thing.what, via, ...(c?.sample && { sample: true }) };
    if (id) {
      if ((await store.get<Review>("review", String(id)))?.from !== "admin") throw new Oops("Only they can change their own words.");
      await edit(id, (o) => ({ ...o, ...next }));
      await log(me.name, "Changed a review added by hand");
      return;
    }
    const now = Date.now(), r: Review = { id: newId(), at: now, ...next, state: "shown", reply: "", from: "admin", agreedAt: now };
    await store.put("review", r.id, r);
    await putOnWebsite();
    await log(me.name, `Added a review from ${name(r)}, sent on ${via}`);
    refresh();
    return { note: r.sample ? "Saved. Samples never show on the website" : "On the website" };
  });
}

async function askable(id: string) {
  await loadSiteNow();
  const c = await store.get<Client>("client", String(id));
  if (!c) throw new Oops("This client no longer exists.");
  if (c.sample) throw new Oops("This is a sample client, so there is nobody to ask.");
  const things = await thingsFor(c.id);
  if (!things.length) throw new Oops("They can write a review once they had a call or paid for something.");
  await editClient(c.id, (o) => ({ ...o, asked: { ...o.asked, hand: Date.now() } }));
  refresh();
  return { c, things };
}
/** A private link to send on WhatsApp */
export async function askLink(client: string): Promise<Result> {
  return act("business", async (me) => {
    const { c } = await askable(client);
    await log(me.name, `Asked ${c.name} for a review`);
    return { secret: await reviewLink(c.id, me.name) };
  });
}
export async function askByMail(client: string): Promise<Result> {
  return act("business", async (me) => {
    if (!mailOn()) throw new Oops("Email is not set up yet.");
    const { c, things } = await askable(client), r = await mailAsk(c, things.some((t) => t.about !== "call") ? "review-later" : "review-call");
    if (!r.ok) throw new Oops(r.problem ?? "The email did not go.");
    await log(me.name, `Asked ${c.name} for a review by email`);
  });
}
