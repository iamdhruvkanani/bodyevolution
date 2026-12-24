import type { Area } from "@/server/auth";

/** Search in the admin: what a result looks like, and the places that are always there */
export type Found = { id: string; title: string; about: string; href: string; tag?: string };
export type Group = { name: string; rows: Found[] };
type Place = Omit<Found, "id"> & { area?: Area; words?: string };

export const places: Place[] = [
  { title: "Add a call", about: "Bookings", href: "/admin/bookings?new=1", area: "business", words: "new booking appointment" },
  { title: "Add a client", about: "Clients", href: "/admin/clients?new=1", area: "business", words: "new person" },
  { title: "Add an order", about: "Orders", href: "/admin/orders?new=1", area: "money", words: "new sale payment" },
  { title: "Add a task", about: "Today", href: "/admin?show=tasks#tasks", words: "new reminder to do todo" },
  { title: "Today", about: "Page", href: "/admin", words: "home dashboard" },
  { title: "Bookings", about: "Page", href: "/admin/bookings", area: "business", words: "calls consultations" },
  { title: "Month calendar", about: "Bookings", href: "/admin/bookings?view=month", area: "business", words: "calls schedule" },
  { title: "Call times", about: "Bookings", href: "/admin/hours", area: "business", words: "hours availability holiday days off" },
  { title: "Clients", about: "Page", href: "/admin/clients", area: "business", words: "people customers" },
  { title: "Messages", about: "Page", href: "/admin/messages", area: "business", words: "chat whatsapp" },
  { title: "Reviews", about: "Page", href: "/admin/reviews", area: "business", words: "stars rating testimonials feedback" },
  { title: "Add a review", about: "Reviews", href: "/admin/reviews?new=1", area: "business", words: "new testimonial whatsapp" },
  { title: "Orders", about: "Page", href: "/admin/orders", area: "money", words: "payments sales" },
  { title: "Reports", about: "Page", href: "/admin/reports", words: "analytics statistics numbers" },
  { title: "Visitors", about: "Reports", href: "/admin/reports?tab=visitors", words: "traffic analytics city device" },
  { title: "Pages", about: "Reports", href: "/admin/reports?tab=pages", words: "views analytics" },
  { title: "Booking form", about: "Reports", href: "/admin/reports?tab=form", words: "steps drop conversion" },
  { title: "Calls", about: "Reports", href: "/admin/reports?tab=calls", area: "business" },
  { title: "Clients in numbers", about: "Reports", href: "/admin/reports?tab=clients", area: "business", words: "quiet membership ends" },
  { title: "Money", about: "Reports", href: "/admin/reports?tab=money", area: "money", words: "income revenue goal owed" },
  { title: "Links for posts", about: "Reports", href: "/admin/reports?tab=links", words: "instagram campaign track utm" },
  { title: "Website", about: "Page", href: "/admin/website", area: "site", words: "edit content" },
  { title: "Menus", about: "Website", href: "/admin/website/menus", area: "site", words: "navigation hide page" },
  { title: "Google titles", about: "Website", href: "/admin/website/search", area: "site", words: "seo description" },
  { title: "Sanskrit verses", about: "Page", href: "/admin/verses", area: "site", words: "quotes shlok" },
  { title: "Words", about: "Page", href: "/admin/words", area: "site", words: "translation hindi gujarati language text" },
  { title: "Photos", about: "Page", href: "/admin/photos", area: "site", words: "images pictures upload" },
  { title: "Switches", about: "Settings", href: "/admin/settings?tab=switches", area: "settings", words: "features diet plans turn on off" },
  { title: "People", about: "Settings", href: "/admin/settings?tab=people", area: "settings", words: "team staff coach editor roles" },
  { title: "Emails", about: "Settings", href: "/admin/settings?tab=emails", area: "settings", words: "mail reminders sent" },
  { title: "Data and backup", about: "Settings", href: "/admin/settings?tab=data", area: "settings", words: "samples database restore download" },
  { title: "Activity", about: "Settings", href: "/admin/settings?tab=log", area: "settings", words: "log history" },
  { title: "My account", about: "Settings", href: "/admin/settings?tab=me", words: "password name sign out" },
];

/** Small letters, no accents */
export const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** 0 = not found, higher = better. Every word that was typed has to be somewhere. */
export function score(q: string, title: string, rest = "") {
  const t = plain(title), all = `${t} ${plain(rest)}`, words = plain(q).split(/\s+/).filter(Boolean);
  if (!words.length || !words.every((w) => all.includes(w))) return 0;
  const start = (s: string, w: string) => s.startsWith(w) || s.includes(` ${w}`);
  return 1 + (t.startsWith(plain(q).trim()) ? 4 : 0) + words.reduce((n, w) => n + (start(t, w) ? 2 : t.includes(w) ? 1 : start(all, w) ? 0.5 : 0), 0) / words.length;
}
export const best = <T,>(list: T[], of: (x: T) => number, most: number) => list.map((x) => [of(x), x] as const).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).slice(0, most).map(([, x]) => x);
