/**
 * SWITCHES: turn whole parts of the site on or off without deleting any code.
 * Change a value, save, and the site updates everywhere (menus, links, pages).
 * They can also be changed in the admin, under Settings.
 */
import { live } from "@/lib/live";
type Features = {
  /** "v2" = the current Home page. "v1" = the original one (always viewable at /design/home-v1). */
  homeVersion: "v1" | "v2";
  /** "v2" = the current header. "v1" = the first one, with the strip on top. */
  headerVersion: "v1" | "v2";
  /**
   * Selling ready-made diet plans. false = hidden from menus, cart, footer and
   * copy, and /diet-plans sends visitors to the consultation instead.
   * The pages and plans are all still in the code; set to true to bring them back.
   */
  dietPlans: boolean;
  /**
   * Keep consultation forms people send, so they appear in the admin under
   * Bookings, and hold the time they picked. false = the form is a preview and
   * nothing is sent. No money is taken either way until payments are connected.
   */
  takeBookings: boolean;
  /** People can make their own account. false = only clients you invite can. */
  signUp: boolean;
  /** Count visits for the admin's Reports, without cookies or names (docs/TRACKING.md) */
  countVisits: boolean;
  /** Real reviews on the website, once there are three (src/content/client-reviews.ts) */
  showReviews: boolean;
};

export const features: Features = live("features", {
  homeVersion: "v2",
  headerVersion: "v2",
  dietPlans: false,
  takeBookings: false,
  signUp: true,
  countVisits: true,
  showReviews: true,
});
