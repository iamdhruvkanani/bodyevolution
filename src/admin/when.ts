import { clock, formatDate } from "@/i18n/dates";
import { indiaDate } from "@/lib/slots";

/** Dates and times the way the admin shows them. Always India time. */
export const dayName = (at: number | string, now = Date.now()) => {
  const t = typeof at === "string" ? Date.parse(at) : at;
  const gap = Math.round((Date.parse(indiaDate(t)) - Date.parse(indiaDate(now))) / 86_400_000);
  if (gap === 0) return "Today";
  if (gap === 1) return "Tomorrow";
  if (gap === -1) return "Yesterday";
  return formatDate(t, "en", { weekday: "short", day: "numeric", month: "short", ...(Math.abs(gap) > 300 && { year: "numeric" }) });
};
export const time = (at: number | string) => clock(typeof at === "string" ? Date.parse(at) : at, "en");
export const when = (at: number | string, now?: number) => (at ? `${dayName(at, now)}, ${time(at)}` : "No time yet");
export const date = (at: number | string) => formatDate(typeof at === "string" ? Date.parse(at) : at, "en", { day: "numeric", month: "short", year: "numeric" });
/** "17:30" in India, for a time box */
export const hhmm = (at: string) => new Date(Date.parse(at) + 330 * 60_000).toISOString().slice(11, 16);
export const waLink = (mobile: string, text = "") => `https://wa.me/91${mobile}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
