import type { Lang } from "@/i18n/config";
import type { Answers } from "@/lib/booking";

/** The business records the admin works with. Stored encrypted: see src/server/store.ts */
export const bookingStates = { waiting: "Waiting for deposit", confirmed: "Confirmed", done: "Done", missed: "Missed", cancelled: "Cancelled" } as const;
export type BookingState = keyof typeof bookingStates;
export type Booking = {
  id: string;
  createdAt: number;
  client: string;
  name: string;
  email: string;
  mobile: string;
  /** The exact moment, or "" when the time is still open */
  slot: string;
  /** What they wrote when no time suited them */
  wish: string;
  state: BookingState;
  deposit: number;
  paid: boolean;
  /** The order that records the deposit */
  order: string;
  meet: string;
  remind: string[];
  /** Reminder ids already sent */
  sent: string[];
  answers: Answers;
  notes: string;
  /** When each email about this call went out */
  mailed?: Partial<Record<"received" | "booked" | "cancelled" | "day" | "hour" | "nolink", number>>;
  from: "website" | "admin";
  /** When they ticked the agreements on the form */
  agreedAt?: number;
  /** What brought them here, see figures.ts */
  source?: string;
  link?: string;
  sample?: boolean;
};

export const clientStates = { lead: "New", active: "Active", paused: "Paused", past: "Past" } as const;
export type ClientState = keyof typeof clientStates;
export type Client = {
  id: string;
  createdAt: number;
  name: string;
  email: string;
  mobile: string;
  city: string;
  goal: string;
  state: ClientState;
  /** "2027-01-05", or "" */
  followUp: string;
  plan: { food: string; training: string; at: number };
  notes: { at: number; by: string; text: string }[];
  weights: { d: string; kg: number }[];
  sample?: boolean;
  /** The language they read in */
  lang?: Lang;
  /** How they found you: worked out on the website, or picked by you */
  source?: string;
  /** Their sign-in, once they have one (kind "account") */
  account?: string;
  /** They signed up by themselves */
  selfMade?: boolean;
  /** Signed up with an email address nobody has checked yet, so nothing may be joined to them by email alone */
  unproven?: boolean;
  /** Another client who may be the same person: the coach decides */
  maybe?: string;
  /** When they were asked for a review: after a call, weeks into a program, or by hand */
  asked?: Partial<Record<"call" | "later" | "hand", number>>;
};

export const orderStates = { paid: "Paid", waiting: "Waiting", refunded: "Refunded", cancelled: "Cancelled" } as const;
export type OrderState = keyof typeof orderStates;
export type OrderItem = { kind: "program" | "plan" | "membership" | "deposit" | "other"; ref: string; name: string; price: number };
export type Order = {
  id: string;
  number: string;
  at: number;
  client: string;
  name: string;
  items: OrderItem[];
  total: number;
  method: string;
  state: OrderState;
  note: string;
  sample?: boolean;
};
export const payMethods = ["UPI", "Cash", "Bank transfer", "Card", "Razorpay"];

export type Message = { at: number; from: "coach" | "client"; text: string; by?: string; via?: string };
/** `seen`: when the client last opened the conversation */
export type Thread = { client: string; items: Message[]; unread: boolean; seen?: number; sample?: boolean };

export const reviewStates = { new: "To check", shown: "On the website", hidden: "Not shown" } as const;
export type ReviewState = keyof typeof reviewStates;
/** What a client wrote about you. Their words are never changed by anyone else. */
export type Review = {
  id: string; at: number;
  /** "" when it was added by hand without picking a client */
  client: string;
  /** The name as they want it shown, "" = no name */
  who: string; city: string; stars: number; text: string;
  /** See src/content/client-reviews.ts */
  about: string; what: string;
  state: ReviewState;
  /** Why it is not shown */
  why?: string;
  /** Shown before the others */
  pin?: boolean;
  reply: string;
  from: "client" | "admin";
  /** Added by hand: where they sent it */
  via?: string;
  /** When they said it may be shown */
  agreedAt: number;
  sample?: boolean;
};

/** Something to remember. `who` is the person it is for ("" = everyone), `by` who wrote it. */
export type Task = {
  id: string; at: number; text: string;
  /** "2027-01-05", or "" for any time */
  due: string;
  repeat: "" | "day" | "week" | "month";
  /** The first date, so "every month on the 31st" stays the 31st */
  start: string;
  client: string; who: string; by: string;
  /** When it was done, or 0 */
  done: number;
  sample?: boolean;
};

export type Result = { ok: true; id?: string; note?: string; secret?: string } | { ok: false; error: string };
export const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
