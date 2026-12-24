/**
 * SANSKRIT VERSES: one for every place on the website. Each can be changed, hidden
 * or made stronger on its own in the admin (/admin/verses), or here.
 *
 * They are background only: never translated, never read out, never explained.
 * `source` is a note for whoever edits them and is not shown on the website.
 *
 * TO ADD A PLACE add an entry here, then draw it with <VerseGhost at="your.id" />.
 */
import { live } from "@/lib/live";
import { statements, whispers } from "@/content/quotes";

export type VerseStrength = "soft" | "normal" | "strong";
export type PlacedVerse = { sa: string; show: boolean; strength: VerseStrength; source: string };

const from = (v: { sa: string; src: string }): PlacedVerse => ({ sa: v.sa, show: true, strength: "normal", source: v.src });
const { open, mid, close } = statements;
const w = whispers;

/** Where each verse sits, for the admin. `tone` is the background it is drawn on. */
export const versePlaces = [
  { id: "home.hero", page: "Home", name: "Opening", path: "/", tone: "default" },
  { id: "home.how", page: "Home", name: "How it works", path: "/", tone: "onDark" },
  { id: "home.coach", page: "Home", name: "Your coach", path: "/", tone: "default" },
  { id: "home.cta", page: "Home", name: "Closing block", path: "/", tone: "onAccent" },
  { id: "menu", page: "Everywhere", name: "Phone menu", path: "/", tone: "onDark" },
  { id: "missing", page: "Everywhere", name: "Page not found", path: "/not-here", tone: "default" },
  { id: "login", page: "Everywhere", name: "Sign-in page", path: "/login", tone: "default" },
  { id: "booking", page: "Consultation", name: "Opening", path: "/book-consultation", tone: "default" },
  { id: "programs", page: "Workout programs", name: "Opening", path: "/workout-programs", tone: "default" },
  { id: "program.cta", page: "Workout programs", name: "Closing block on each program", path: "/workout-programs/home-starter", tone: "onAccent" },
  { id: "plans", page: "Diet plans", name: "Opening", path: "/diet-plans", tone: "default" },
  { id: "membership", page: "Membership", name: "Opening", path: "/membership", tone: "default" },
  { id: "membership.cta", page: "Membership", name: "Closing block", path: "/membership", tone: "onAccent" },
  { id: "results", page: "Results", name: "Opening", path: "/transformations", tone: "default" },
  { id: "results.cta", page: "Results", name: "Closing block", path: "/transformations", tone: "onAccent" },
  { id: "tools", page: "Free tools", name: "Opening", path: "/free-tools", tone: "default" },
  { id: "tools.cta", page: "Free tools", name: "Closing block", path: "/free-tools", tone: "onAccent" },
  { id: "about", page: "About", name: "Opening", path: "/about", tone: "default" },
  { id: "about.cta", page: "About", name: "Closing block", path: "/about", tone: "onAccent" },
  { id: "blog", page: "Blog", name: "Below the articles", path: "/blog", tone: "default" },
  { id: "blog.cta", page: "Blog", name: "Closing block on the list", path: "/blog", tone: "onAccent" },
  { id: "post.cta", page: "Blog", name: "Closing block on each article", path: "/blog/how-to-work-out-your-macros", tone: "onAccent" },
  { id: "contact", page: "Contact", name: "Beside the form", path: "/contact", tone: "default" },
  { id: "contact.cta", page: "Contact", name: "Closing block", path: "/contact", tone: "onAccent" },
  { id: "privacy", page: "Legal pages", name: "Privacy Policy", path: "/privacy", tone: "default" },
  { id: "terms", page: "Legal pages", name: "Terms of Service", path: "/terms", tone: "default" },
  { id: "refund-policy", page: "Legal pages", name: "Refund Policy", path: "/refund-policy", tone: "default" },
  { id: "medical-disclaimer", page: "Legal pages", name: "Medical Disclaimer", path: "/medical-disclaimer", tone: "default" },
] as const satisfies readonly { id: string; page: string; name: string; path: string; tone: "default" | "onDark" | "onAccent" }[];

export type VersePlace = (typeof versePlaces)[number]["id"];

export const verses = live<Record<VersePlace, PlacedVerse>>("verses", {
  "home.hero": from(open),
  "home.how": from(mid),
  "home.coach": from(w.transformations),
  "home.cta": from(close),
  menu: from(close),
  missing: from(w.transformations),
  login: from(open),
  booking: from(close),
  programs: from(w.programs),
  "program.cta": from(close),
  plans: from(w.plans),
  membership: from(mid),
  "membership.cta": from(close),
  results: from(w.transformations),
  "results.cta": from(close),
  tools: from(w.tools),
  "tools.cta": from(close),
  about: from(open),
  "about.cta": from(close),
  blog: from(w.plans),
  "blog.cta": from(close),
  "post.cta": from(close),
  contact: from(w.faq),
  "contact.cta": from(close),
  privacy: from(w.reviews),
  terms: from(w.reviews),
  "refund-policy": from(w.reviews),
  "medical-disclaimer": from(w.reviews),
});

/** Verses already chosen for this site, to pick from in the admin */
export const verseLibrary = [open, mid, close, w.programs, w.plans, w.howItWorks, w.transformations, w.membership, w.reviews, w.tools, w.faq].map((v) => ({ sa: v.sa, source: v.src }));
