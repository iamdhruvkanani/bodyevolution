/**
 * REVIEWS ON THE WEBSITE. Written by real clients and approved in the admin under
 * Reviews. Nothing is typed in here: this list is filled by src/server/reviews.ts.
 *
 * They only show once there are three (showFrom), so the site never has an empty or
 * thin section. The average counts every review that is shown, low ones too.
 * The invented ones for the first Home page are in reviews.ts and never come here.
 */
import { features } from "@/config/features";
import { live } from "@/lib/live";

export type ClientReview = {
  id: string;
  at: number;
  /** As they chose it. "" = they did not want a name */
  who: string;
  city: string;
  stars: number;
  text: string;
  /** "call", "membership", "program:home-starter" or "plan:..." */
  about: string;
  /** What that is called, e.g. "Home Starter" */
  what: string;
  /** Your public answer, or "" */
  reply: string;
  pin?: boolean;
};

/** Shown ones first, then the newest */
export const clientReviews: ClientReview[] = live("clientReviews", []);

export const showFrom = 3;
export const reviewsOn = () => features.showReviews && clientReviews.length >= showFrom;
export const reviewsAbout = (about: string) => (reviewsOn() ? clientReviews.filter((r) => r.about === about) : []);
export const averageOf = (list: { stars: number }[]) => (list.length ? Math.round((list.reduce((n, r) => n + r.stars, 0) / list.length) * 10) / 10 : 0);
/** How many of each, five stars first */
export const barsOf = (list: { stars: number }[]) => [5, 4, 3, 2, 1].map((stars) => ({ stars, n: list.filter((r) => r.stars === stars).length }));

export const starWords = ["Poor", "Not great", "OK", "Good", "Great"];
export const REVIEW_MIN = 20, REVIEW_MAX = 800;
/** The language a review is written in, so screen readers and fonts get it right */
export const writtenIn = (s: string) => (/[\u0a80-\u0aff]/.test(s) ? "gu" : /[\u0900-\u097f]/.test(s) ? "hi" : "en");
