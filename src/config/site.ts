/**
 * Single place for brand details and navigation.
 * Anything left empty ("") is simply not shown on the site.
 */
export const siteConfig = {
  name: "Body Evolution",
  tagline: "Lifestyle Changes",
  description:
    "Expert-led diet plans, workout video programs, memberships and online consultations, with every step of your transformation in one place.",

  copyrightYear: 2026,

  contactEmail: "", // e.g. "hello@yourdomain.com"
  whatsapp: "", // international format without +, e.g. "919876543210"
  social: {
    instagram: "", // e.g. "https://instagram.com/yourhandle"
    youtube: "", // e.g. "https://youtube.com/@yourchannel"
  },
};

/**
 * Public navigation. A page is only linked once `live` is true, so the menu
 * never points at a page that does not exist yet. The `phase` matches
 * docs/PLAN.md.
 */
export const navItems = [
  { label: "Home", href: "/", live: true, phase: 0 },
  { label: "Diet Plans", href: "/diet-plans", live: false, phase: 1 },
  { label: "Workout Programs", href: "/workout-programs", live: false, phase: 1 },
  { label: "Membership", href: "/membership", live: false, phase: 1 },
  { label: "Consultation", href: "/book-consultation", live: false, phase: 3 },
  { label: "Transformations", href: "/transformations", live: false, phase: 4 },
  { label: "Blog", href: "/blog", live: false, phase: 4 },
  { label: "About", href: "/about", live: false, phase: 4 },
  { label: "Contact", href: "/contact", live: false, phase: 4 },
] as const;

export const liveNavItems = navItems.filter((item) => item.live);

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
