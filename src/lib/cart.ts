/**
 * Cart pricing: pure functions, no UI, easy to check.
 *
 * Rules (all prices come from the content files, so they cannot drift):
 *  1. A line's price is the item's list price.
 *  2. If a membership is in the cart, every workout program in it is INCLUDED
 *     (membership gives the whole library), so its price is taken off.
 *  3. A bundle applies once when the cart still has a diet plan AND a paid
 *     program: the highest-priced pair is charged the bundle price, if that is
 *     lower than buying them separately.
 *  4. One code can be used: a coupon takes a percentage off what is left, a
 *     friend's referral code takes a fixed amount off (never below zero).
 * The server must repeat all of this when payments go live.
 */
import { features } from "@/config/features";
import { coupons } from "@/content/checkout";
import { referral, sampleCodes } from "@/content/referral";
import { tiers } from "@/content/membership";
import { bundle, plans } from "@/content/plans";
import { programs } from "@/content/programs";

export type CartItem =
  | { kind: "plan"; id: string; diet: "veg" | "non-veg" }
  | { kind: "program"; id: string }
  | { kind: "membership"; id: "monthly" | "quarterly" | "yearly" };

export type Line = {
  key: string;
  item: CartItem;
  name: string;
  meta: string;
  price: number;
  image?: string;
  position?: string;
  href: string;
  /** Diet options for a plan, so the cart can offer a switch */
  dietOptions?: ("veg" | "non-veg")[];
  /** true when a membership in the cart already covers this program */
  included: boolean;
};

export const itemKey = (i: CartItem) => `${i.kind}:${i.id}`;

/** Turn a stored item into a displayable line, or null if it no longer exists */
export function resolve(item: CartItem): Omit<Line, "included"> | null {
  if (item.kind === "plan") {
    if (!features.dietPlans) return null; // not on sale: see src/config/features.ts
    const p = plans.find((x) => x.id === item.id);
    if (!p) return null;
    const diet = p.diet.includes(item.diet) ? item.diet : p.diet[0];
    return { key: itemKey(item), item: { ...item, diet }, name: p.name, meta: `Diet plan, ${p.weeks} weeks, ${diet === "veg" ? "veg" : "non-veg"}`, price: p.price, image: p.photo, position: p.photoPosition, href: `/diet-plans/${p.id}`, dietOptions: p.diet };
  }
  if (item.kind === "program") {
    const p = programs.find((x) => x.id === item.id);
    if (!p) return null;
    return { key: itemKey(item), item, name: p.name, meta: `Workout program, ${p.weeks} weeks, ${p.where === "home" ? "at home" : "in the gym"}`, price: p.price, image: p.photo, position: p.photoPosition, href: `/workout-programs/${p.id}` };
  }
  const t = tiers.find((x) => x.id === item.id);
  if (!t) return null;
  return { key: itemKey(item), item, name: `${t.name} membership`, meta: `${t.billed}, renews automatically`, price: t.price, href: "/membership" };
}

export type Priced = {
  lines: Line[];
  subtotal: number;
  included: number;
  bundle: number;
  coupon: { code: string; label: string; amount: number; friend?: boolean } | null;
  total: number;
  hasMembership: boolean;
};

type Code = { code: string; label: string; percent?: number; amount?: number; friend?: boolean };
const codes = (): Code[] => [...coupons, ...sampleCodes.map((code) => ({ code, label: `₹${referral.friendGets} off your first order`, amount: referral.friendGets, friend: true }))];
export const findCoupon = (code: string) => codes().find((c) => c.code === code.trim().toUpperCase());

export function priceCart(items: CartItem[], couponCode?: string | null): Priced {
  const base = items.map(resolve).filter((l): l is Omit<Line, "included"> => l !== null);
  const hasMembership = base.some((l) => l.item.kind === "membership");
  const lines: Line[] = base.map((l) => ({ ...l, included: hasMembership && l.item.kind === "program" }));

  const subtotal = lines.reduce((s, l) => s + l.price, 0);
  const included = lines.filter((l) => l.included).reduce((s, l) => s + l.price, 0);

  // Bundle: best pair among what is still paid for
  const paidPlans = lines.filter((l) => l.item.kind === "plan").map((l) => l.price);
  const paidPrograms = lines.filter((l) => l.item.kind === "program" && !l.included).map((l) => l.price);
  let bundleSaving = 0;
  if (paidPlans.length && paidPrograms.length) {
    const pair = Math.max(...paidPlans) + Math.max(...paidPrograms);
    bundleSaving = Math.max(0, pair - bundle.price);
  }

  const afterOffers = subtotal - included - bundleSaving;
  const found = couponCode ? findCoupon(couponCode) : undefined;
  const coupon = found ? { code: found.code, label: found.label, amount: found.amount ? Math.min(found.amount, afterOffers) : Math.round((afterOffers * (found.percent ?? 0)) / 100), friend: found.friend } : null;
  const total = afterOffers - (coupon?.amount ?? 0);
  return { lines, subtotal, included, bundle: bundleSaving, coupon, total, hasMembership };
}
