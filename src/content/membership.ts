/**
 * MEMBERSHIP: edit this file to change the membership offer on the Home page.
 *
 * SAMPLE CONTENT for design review only. Prices, perks and the free-trial
 * offer below are placeholders, NOT real offers. Replace with your real ones
 * (later they load from the database / admin panel).
 *
 * `months` is how many months one payment covers. The page works out the price
 * per month and the saving against the monthly plan by itself.
 * Set `trial.enabled` to false to hide the free-trial line (it is optional).
 */
import { features } from "@/config/features";
export type Tier = {
  id: "monthly" | "quarterly" | "yearly";
  name: string;
  months: number;
  /** What the client pays each billing period */
  price: number;
  /** Text under the price: how it is billed */
  billed: string;
  /** Short badge on the card */
  badge?: string;
  /** Highlight this one (raised, coral) */
  featured?: boolean;
  /** What is different about this plan (the benefits below are shared by all) */
  extras: string[];
};

export const tiers: Tier[] = [
  {
    id: "monthly",
    name: "Monthly",
    months: 1,
    price: 999,
    billed: "Billed every month",
    extras: ["Pay month to month", "Cancel anytime"],
  },
  {
    id: "quarterly",
    name: "Quarterly",
    months: 3,
    price: 2499,
    billed: "Billed every 3 months",
    badge: "Most popular",
    featured: true,
    extras: ["One payment every 3 months", "Cancel anytime"],
  },
  {
    id: "yearly",
    name: "Yearly",
    months: 12,
    price: 7999,
    billed: "Billed once a year",
    badge: "Best value",
    extras: ["One payment a year", "1 free 1:1 consultation"],
  },
];

/** What every member gets, whichever plan they pick */
export const benefits = [
  { title: "Every workout program", body: "The full video library, week by week and day by day.", icon: "play" },
  { title: "New content every month", body: "Fresh workouts and member-only material added regularly.", icon: "calendar" },
  ...(features.dietPlans ? [{ title: "Member-only diet plans", body: "Extra meal plans and recipes, free for members.", icon: "leaf" } as const] : []),
  { title: "Weekly check-ins", body: "Log your week and get a reply from your coach.", icon: "chart" },
  { title: "Priority support", body: "Questions answered first, by chat.", icon: "heart" },
  { title: "Private progress tracking", body: "Weight, measurements and photos, visible only to you and your coach.", icon: "shield" },
] as const;

/** Optional free trial or first-month offer */
export const trial = {
  enabled: true,
  text: "New here? Start with 7 days free. Cancel before it ends and pay nothing.",
};

/** Reassurance under the prices */
export const membershipNotes = [
  "Renews automatically",
  "A reminder before every renewal",
  "Upgrade, downgrade or cancel from your account",
  "Access pauses if a payment fails",
];

/** "Billing, plainly" on the Membership page. Keep it true to how billing really works. */
export const billingSteps = [
  { title: "You choose a plan", body: "Monthly, quarterly or yearly. You can switch later." },
  { title: "You pay securely", body: "Through Razorpay. Your card details never touch our website." },
  { title: "We remind you before every renewal", body: "An email before each charge, so nothing surprises you." },
  { title: "You change or cancel yourself", body: "From your account, any time. No emails or phone calls needed." },
];
export const billingFootnote = "If a renewal payment fails, access pauses until it goes through. We will remind you so you can fix it quickly.";

export const perMonth = (t: Tier) => Math.round(t.price / t.months);
export const monthlyPrice = () => tiers.find((t) => t.id === "monthly")!.price;
/** Saving against paying the monthly price for the same number of months */
export const savingVsMonthly = (t: Tier) => {
  const full = monthlyPrice() * t.months;
  return Math.max(0, Math.round(((full - t.price) / full) * 100));
};
