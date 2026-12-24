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
  from: "website" | "admin";
  /** When they ticked the agreements on the form */
  agreedAt?: number;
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
export type Thread = { client: string; items: Message[]; unread: boolean; sample?: boolean };

export type Result = { ok: true; id?: string; note?: string } | { ok: false; error: string };
export const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
