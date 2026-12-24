"use server";

import { refresh } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { after } from "next/server";
import type { Client, Review } from "@/admin/types";
import type { MyReviews } from "@/client/types";
import { REVIEW_MAX, REVIEW_MIN } from "@/content/client-reviews";
import { text } from "@/server/act";
import { tooMany, visitor } from "@/server/auth";
import { getAccount, readReviewLink } from "@/server/clients";
import { tellTeam } from "@/server/notify";
import { keepReview, myReviews, namesFor, putOnWebsite } from "@/server/reviews";
import { loadSiteNow } from "@/server/site";
import { store } from "@/server/store";

/** Writing a review: signed in, or with the private link we sent (then `token` is set). Only ever about yourself. */
export type Said = { ok: true; reviews: MyReviews } | { ok: false; error: string };
const GONE = "This link has expired. Ask your coach for a new one.";

async function who(token?: string): Promise<Client | null> {
  if (token) return (await tooMany(`invite:${await visitor()}`, 40)) ? null : readReviewLink(token);
  const a = await getAccount(), c = a && (await store.get<Client>("client", a.client));
  return c && c.account === a.id ? c : null;
}
async function tidy(fn: () => Promise<Said>): Promise<Said> {
  try {
    await loadSiteNow();
    return await fn();
  } catch (e) {
    unstable_rethrow(e);
    console.error("Review failed:", e instanceof Error ? e.message : e);
    return { ok: false, error: "That did not save. Please try again." };
  }
}

/** Opens the private link */
export async function openReview(token: string): Promise<{ name: string; reviews: MyReviews } | null> {
  try {
    await loadSiteNow();
    const c = token ? await who(token) : null;
    return c && { name: c.name.split(" ")[0], reviews: await myReviews(c) };
  } catch (e) {
    console.error("Review link failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

export async function sendReview(v: { about: string; stars: number; text: string; who: string; city: string; agree: boolean }, token?: string): Promise<Said> {
  return tidy(async () => {
    const c = await who(token);
    if (!c) return { ok: false, error: token ? GONE : "Please sign in again." };
    if (await tooMany(`review:${c.id}`, 15, 60 * 60_000)) return { ok: false, error: "Too many tries. Please wait an hour, or message us." };
    const stars = Number(v?.stars), words = text(v?.text, 5000).replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n"), name = String(v?.who ?? "");
    if (![1, 2, 3, 4, 5].includes(stars)) return { ok: false, error: "Pick how many stars." };
    if (words.length < REVIEW_MIN) return { ok: false, error: "Please write a little more." };
    if (words.length > REVIEW_MAX) return { ok: false, error: "That is a bit long. Please shorten it." };
    if (!namesFor(c.name).includes(name)) return { ok: false, error: "Pick how your name should show." };
    if (v.agree !== true) return { ok: false, error: "Please tick that we may show it." };
    const r = await keepReview(c, { about: String(v.about), stars, text: words, who: name, city: text(v.city, 40).replace(/\s+/g, " ") });
    if (r === undefined) return { ok: false, error: "You can write about this once you have had it." };
    if (r && !c.sample) after(() => tellTeam(`${r.first ? "New" : "Changed"} review from ${c.name}`, `They gave ${stars} of 5 stars. Read it and decide if it goes on the website.`, "/admin/reviews", "Read the review"));
    refresh();
    return { ok: true, reviews: await myReviews(c) };
  });
}

/** They no longer want it anywhere */
export async function removeMyReview(about: string, token?: string): Promise<Said> {
  return tidy(async () => {
    const c = await who(token);
    if (!c) return { ok: false, error: token ? GONE : "Please sign in again." };
    for (const r of (await store.all<Review>("review")).filter((x) => x.client === c.id && x.from === "client" && x.about === about)) await store.remove("review", r.id);
    await putOnWebsite();
    refresh();
    const now = await myReviews(c);
    return { ok: true, reviews: { ...now, things: now.things.map((t) => (t.about === about ? { ...t, mine: null } : t)) } };
  });
}
