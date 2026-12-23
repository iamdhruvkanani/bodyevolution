import { features } from "./features";

/**
 * Single place for brand details and navigation.
 * Anything left empty ("") is simply not shown on the site.
 */
export const siteConfig = {
  name: "Body Evolution",
  tagline: "Lifestyle Changes",
  description: features.dietPlans
    ? "Expert-led diet plans, workout video programs, memberships and online consultations, with every step of your transformation in one place."
    : "One-to-one online coaching, workout video programs and memberships, with every step of your transformation in one place.",

  copyrightYear: 2026,

  /** Footer notes. Keep them true: payments are through Razorpay (see docs/PLAN.md). */
  paymentNote: "Secure checkout with Razorpay: UPI, cards, net banking and wallets.",
  medicalNote: "Plans and sessions are coaching guidance, not medical advice. If you have a medical condition, check with your doctor first.",

  // Before the consultation came first, this strip said:
  // "Instant access after payment · UPI, cards & net banking" (short: "Instant access · UPI, cards & net banking")
  announcement: "Talk to your coach first · 1:1 on Google Meet",
  announcementShort: "Talk to your coach first · Google Meet",

  contactEmail: "", // e.g. "hello@yourdomain.com"
  whatsapp: "", // international format without +, e.g. "919876543210"
  social: {
    instagram: "", // e.g. "https://instagram.com/yourhandle"
    youtube: "", // e.g. "https://youtube.com/@yourchannel"
  },
};

/**
 * Public navigation. `group` decides where an item sits in the header
 * ("primary" = visible links, "more" = dropdown). `live` is false until the
 * real page exists; those routes show a "being designed" placeholder
 * (src/app/[slug]/page.tsx) and are kept out of the sitemap.
 * `phase` matches docs/PLAN.md.
 */
const allNavItems = [
  { label: "Consultation", href: "/book-consultation", group: "primary", live: true, phase: 3, hint: "Book a 1:1 video session" },
  { label: "Diet Plans", href: "/diet-plans", group: "primary", live: true, phase: 1, hint: "Ready-made plans for every goal" },
  { label: "Workout Programs", href: "/workout-programs", group: "primary", live: true, phase: 1, hint: "Follow-along video programs" },
  { label: "Membership", href: "/membership", group: "primary", live: true, phase: 1, hint: "Full library, every month" },
  { label: "Results", href: "/transformations", group: "primary", live: true, phase: 4, hint: "Real client results" },
  { label: "Free Tools", href: "/free-tools", group: "more", live: true, phase: 4, hint: "Macro, calorie, BMI and protein calculators" },
  { label: "Blog", href: "/blog", group: "more", live: false, phase: 4, hint: "Nutrition and fitness articles" },
  { label: "About", href: "/about", group: "more", live: true, phase: 4, hint: "Our story and qualifications" },
  { label: "Contact", href: "/contact", group: "more", live: true, phase: 4, hint: "Questions? Talk to us" },
] as const;

/** What is actually shown: diet plans drop out while they are switched off in features.ts */
export const navItems = allNavItems.filter((i) => features.dietPlans || i.href !== "/diet-plans");

export const primaryNav = navItems.filter((i) => i.group === "primary");
export const moreNav = navItems.filter((i) => i.group === "more");

/**
 * The current header (Header.tsx): short labels, and which items open a panel.
 * Consultation is left out because the header button already goes there.
 */
export const headerNav = (
  [
    { label: "Programs", href: "/workout-programs", panel: "programs" },
    { label: "Diet plans", href: "/diet-plans" },
    { label: "Membership", href: "/membership" },
    { label: "Results", href: "/transformations" },
    { label: "Free tools", href: "/free-tools", panel: "tools" },
    { label: "About", href: "/about" },
  ] as { label: string; href: string; panel?: "programs" | "tools" }[]
).filter((i) => features.dietPlans || i.href !== "/diet-plans");

/** Account pages reached from header icons (Phase 1). */
export const utilityRoutes = [
  { label: "Log in", href: "/login", live: true },
  { label: "Cart", href: "/cart", live: true },
] as const;

/**
 * Legal pages linked from the footer. Not built yet: each needs your decisions
 * and a lawyer's check (see docs/PLAN.md, Phase 4).
 */
export const legalRoutes = [
  { label: "Privacy Policy", href: "/privacy", live: false },
  { label: "Terms of Service", href: "/terms", live: false },
  { label: "Refund Policy", href: "/refund-policy", live: false },
  { label: "Medical Disclaimer", href: "/medical-disclaimer", live: false },
] as const;

/** Routes that exist in the real site map but are not built yet. */
export const placeholderRoutes = [
  ...navItems.filter((i) => !i.live),
  ...utilityRoutes.filter((i) => !i.live),
  ...legalRoutes.filter((i) => !i.live),
];

const hrefs = (list: readonly string[]) => list.flatMap((h) => navItems.filter((i) => i.href === h));

/** The three link groups in the footer */
export const footerGroups = [
  { title: "Start", links: hrefs(["/book-consultation", "/diet-plans", "/workout-programs", "/membership"]).map((i) => ({ label: i.label, href: i.href })) },
  { title: "Company", links: hrefs(["/about", "/transformations", "/free-tools", "/blog", "/contact"]).map((i) => ({ label: i.label, href: i.href })) },
  { title: "Help", links: [{ label: "FAQ", href: "/#faq" }, { label: "Log in", href: "/login" }, { label: "Cart", href: "/cart" }] },
];

/** Home is always live; the rest join the sitemap once `live` is true. */
export const liveNavItems = [{ label: "Home", href: "/" }, ...navItems.filter((i) => i.live)];

/**
 * Canonical site URL used for social previews and the sitemap.
 * Set NEXT_PUBLIC_SITE_URL once the real domain is connected.
 */
export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
