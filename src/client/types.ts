/** What the signed-in client area knows about the person using it. Built on the server in src/server/mine.ts */
export type Talk = { from: "coach" | "me"; at: number; text: string; /** Real words people wrote, so never translated */ own?: boolean };
export type MyState = {
  /** Workouts done: "strength-builder|2|0" (program, week, weekday) */
  done: string[];
  /** Meals eaten: "plan|2027-01-05|8:00 am" */
  meals: string[];
  groceries: string[];
  weights: { d: string; kg: number }[];
  checkins: { week: string; rating: number; note: string }[];
};
/** What this person may write a review about, and what they wrote */
export type MyReviews = { /** How their name can be shown; "" = not at all */ names: string[]; city: string; things: { about: string; what: string; mine: { stars: number; text: string; who: string; city: string; state: "new" | "shown" | "hidden"; reply: string } | null }[] };
export type Tick = "done" | "meals" | "groceries";
export type Mine = {
  /** True for the invented client anyone can look around with */
  sample: boolean;
  name: string;
  email: string;
  mobile: string;
  coach: string;
  /** Coached now, so weekly check-ins make sense */
  active: boolean;
  plans: { id: string; diet: "veg" | "non-veg" | null; /** "2027-01-05", or "" when not started */ started: string }[];
  programs: { id: string; started: string }[];
  /** Has a membership, so every program is open */
  library: boolean;
  membership: { name: string; price: number; since: number; until: number } | null;
  /** What the coach wrote for them */
  written: { food: string; training: string; at: number } | null;
  call: { at: number; state: "waiting" | "confirmed"; meet: string } | null;
  orders: { id: string; at: number; items: string[]; total: number; state: string }[];
  thread: Talk[];
  unread: number;
  state: MyState;
  reviews: MyReviews;
  login: { password: boolean; google: boolean; canGoogle: boolean; /** Their address still needs confirming, and we can email them */ confirm: boolean };
};
export const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;
