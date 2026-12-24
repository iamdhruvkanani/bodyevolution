import { derive, live } from "@/lib/live";
import { features } from "./features";

/**
 * Single place for brand details and navigation.
 * Anything left empty ("") is simply not shown on the site.
 */
export const siteConfig = live("site", {
  name: "Body Evolution",
  tagline: "Lifestyle Changes",

  copyrightYear: 2026,

  /** Footer notes. Keep them true: payments are through Razorpay (see docs/PLAN.md). */
  paymentNote: "Secure checkout with Razorpay: UPI, cards, net banking and wallets.",
  medicalNote: "Plans and sessions are coaching guidance, not medical advice. If you have a medical condition, check with your doctor first.",

  // Before the consultation came first, this strip said:
  // "Instant access after payment · UPI, cards & net banking" (short: "Instant access · UPI, cards & net banking")
  announcement: "Talk to your coach first · 1:1 on Google Meet",
  announcementShort: "Talk to your coach first · Google Meet",

  /**
   * CONTACT DETAILS. Fill these in and they appear on the Contact page, in the
   * footer, the phone menu and the legal pages. Until then they say "coming soon".
   */
  contactEmail: "", // e.g. "hello@yourdomain.com"
  whatsapp: "", // international format without +, e.g. "919876543210"
  phone: "", // for calls, if different from WhatsApp, e.g. "+91 98765 43210"
  hours: "", // when you reply, e.g. "Monday to Saturday, 10 am to 7 pm"
  social: {
    instagram: "", // e.g. "https://instagram.com/yourhandle"
    youtube: "", // e.g. "https://youtube.com/@yourchannel"
  },
});

/** One sentence about the business, for Google and shared links */
export const siteDescription = () =>
  features.dietPlans
    ? "Expert-led diet plans, workout video programs, memberships and online consultations, with every step of your transformation in one place."
    : "One-to-one online coaching, workout video programs and memberships, with every step of your transformation in one place.";

/**
 * YOUR BUSINESS, as the law and Razorpay need to see it. Used by the legal pages
 * and the Contact page. Anything left empty shows as a highlighted gap there.
 */
export const business = live("business", {
  legalName: "", // the registered name, or the owner's full name for a sole proprietor
  address: "", // full postal address with PIN code
  city: "", // whose courts apply, e.g. "Ahmedabad"
  /** Indian online shopping rules ask for a named person who handles complaints */
  grievanceOfficer: "",
  grievanceEmail: "", // empty = contactEmail
});

/**
 * Public navigation. `group` decides where an item sits in the header
 * ("primary" = visible links, "more" = dropdown). `live: false` keeps
 * a page out of the menus and the sitemap.
 * `phase` matches docs/PLAN.md.
 */
const allNavItems = [
  { label: "Consultation", href: "/book-consultation", group: "primary", live: true, phase: 3, hint: "Book a 1:1 video session" },
  { label: "Diet Plans", href: "/diet-plans", group: "primary", live: true, phase: 1, hint: "Ready-made plans for every goal" },
  { label: "Workout Programs", href: "/workout-programs", group: "primary", live: true, phase: 1, hint: "Follow-along video programs" },
  { label: "Membership", href: "/membership", group: "primary", live: true, phase: 1, hint: "Full library, every month" },
  { label: "Results", href: "/transformations", group: "primary", live: true, phase: 4, hint: "Real client results" },
  { label: "Free Tools", href: "/free-tools", group: "more", live: true, phase: 4, hint: "Macro, calorie, BMI and protein calculators" },
  { label: "Blog", href: "/blog", group: "more", live: true, phase: 4, hint: "Nutrition and fitness articles" },
  { label: "About", href: "/about", group: "more", live: true, phase: 4, hint: "Our story and qualifications" },
  { label: "Contact", href: "/contact", group: "more", live: true, phase: 4, hint: "Questions? Talk to us" },
] as const;

/** Pages the admin can show or hide. The consultation always stays. */
export const menuPages = allNavItems.filter((i) => i.href !== "/book-consultation").map(({ label, href }) => ({ label, href }));

/** Pages taken out of the menus, the footer and Google's list, e.g. ["/blog"]. Their addresses still open. */
export const menus = live("menus", { hidden: [] as string[] });
const shown = (href: string) => (features.dietPlans || href !== "/diet-plans") && !menus.hidden.includes(href);

/** What is actually shown: diet plans drop out while they are switched off in features.ts */
export const navItems = derive(() => allNavItems.filter((i) => i.live && shown(i.href)));

export const primaryNav = derive(() => navItems.filter((i) => i.group === "primary"));
export const moreNav = derive(() => navItems.filter((i) => i.group === "more"));

/**
 * The current header (Header.tsx): short labels, and which items open a panel.
 * Consultation is left out because the header button already goes there.
 */
export const headerNav = derive(() =>
  (
  [
    { label: "Programs", href: "/workout-programs", panel: "programs" },
    { label: "Diet plans", href: "/diet-plans" },
    { label: "Membership", href: "/membership" },
    { label: "Results", href: "/transformations" },
    { label: "Free tools", href: "/free-tools", panel: "tools" },
    { label: "About", href: "/about" },
  ] as { label: string; href: string; panel?: "programs" | "tools" }[]
).filter((i) => shown(i.href)),
);

/** Account pages reached from header icons (Phase 1). */
export const utilityRoutes = [
  { label: "Log in", href: "/login", live: true },
  { label: "Cart", href: "/cart", live: true },
] as const;

/** Legal pages, linked from the footer. Words: src/content/legal.ts */
export const legalRoutes = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Medical Disclaimer", href: "/medical-disclaimer" },
] as const;

const hrefs = (list: readonly string[]) => list.flatMap((h) => navItems.filter((i) => i.href === h));

/** The three link groups in the footer */
export const footerGroups = derive(() => [
  { title: "Start", links: hrefs(["/book-consultation", "/diet-plans", "/workout-programs", "/membership"]).map((i) => ({ label: i.label, href: i.href })) },
  { title: "Company", links: hrefs(["/about", "/transformations", "/free-tools", "/blog", "/contact"]).map((i) => ({ label: i.label, href: i.href })) },
  { title: "Help", links: [{ label: "FAQ", href: "/#faq" }, { label: "Log in", href: "/login" }, { label: "Cart", href: "/cart" }] },
]);

/** Every public page in the menus, for the sitemap */
export const liveNavItems = derive(() => [{ label: "Home", href: "/" }, ...navItems]);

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
