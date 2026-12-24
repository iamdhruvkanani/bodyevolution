import "server-only";
import { unstable_rethrow } from "next/navigation";
import type { Result } from "@/admin/types";
import { need, type Area, type Me } from "@/server/auth";
import { StorageError } from "@/server/store";

/** A problem worth telling the person about, in plain words */
export class Oops extends Error {}

/** Every admin action goes through here: checks who is asking, then turns problems into a message */
export async function act(area: Area | undefined, fn: (me: Me) => Promise<void | Partial<{ id: string; note: string; secret: string }>>): Promise<Result> {
  const me = await need(area);
  try {
    return { ok: true, ...((await fn(me)) ?? {}) };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof Oops || e instanceof StorageError) return { ok: false, error: e.message };
    console.error("Admin action failed:", e instanceof Error ? e.message : e);
    return { ok: false, error: "That did not save. Please try again." };
  }
}

export const text = (v: unknown, max = 200) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "");
export const isId = (v: unknown): v is string => typeof v === "string" && /^[\w-]{4,80}$/.test(v);
/** "2027-01-05" and "17:30", India time, as an exact moment */
export function moment(date: unknown, time: unknown) {
  if (typeof date !== "string" || typeof time !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) throw new Oops("Pick a date and a time.");
  const at = new Date(`${date}T${time}:00+05:30`);
  if (Number.isNaN(at.getTime())) throw new Oops("Pick a date and a time.");
  return at.toISOString();
}
