"use client";

import { useSyncExternalStore } from "react";
import { owned, seedWeights } from "@/content/demo-client";
import { programs } from "@/content/programs";
import { addDays, dayKey, doneKey, mondayOf, sessionDate, startOfDay, weekdayIndex } from "@/lib/demo";

/**
 * The sample client's activity, kept in this browser so the dashboard preview can be
 * played with: workouts done, meals ticked, weight logs, check-ins. It starts with
 * believable progress (built from today's date) and nothing leaves the browser.
 */
export type DemoState = {
  done: string[];
  meals: string[];
  groceries: string[];
  weights: { d: string; kg: number }[];
  checkins: { week: string; rating: number; note: string }[];
  messages: { at: number; text: string }[];
  /** The sample messages have been opened, so the unread mark goes */
  read: boolean;
};
const KEY = "be-demo";
const EMPTY: DemoState = { done: [], meals: [], groceries: [], weights: [], checkins: [], messages: [], read: false };

function seed(): DemoState {
  const now = startOfDay(new Date());
  const done: string[] = [];
  for (const o of owned.programs) {
    const p = programs.find((x) => x.id === o.id);
    if (!p || o.startedDaysAgo === 0) continue;
    for (let w = 1; w <= p.weeks; w++) {
      p.week.forEach((session, d) => {
        const date = sessionDate(o.startedDaysAgo, w, d, now);
        if (session && date >= mondayOf(addDays(now, -o.startedDaysAgo)) && date < now) done.push(doneKey(p.id, w, d));
      });
    }
  }
  // one weight log a week, ending last week
  const weights = seedWeights.map((kg, i) => ({ d: dayKey(addDays(now, -7 * (seedWeights.length - i))), kg }));
  return { ...EMPTY, done, weights };
}

let cache: { raw: string | null; state: DemoState } | null = null;
const listeners = new Set<() => void>();

function read(): DemoState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* private mode */
  }
  if (cache && cache.raw === raw) return cache.state;
  let state: DemoState;
  try {
    state = raw ? { ...EMPTY, ...(JSON.parse(raw) as DemoState) } : seed();
  } catch {
    state = seed();
  }
  cache = { raw, state };
  return state;
}
function write(next: DemoState) {
  const raw = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* ignore */
  }
  cache = { raw, state: next };
  listeners.forEach((l) => l());
}
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};

export const useDemo = (): DemoState => useSyncExternalStore(subscribe, read, () => EMPTY);

const toggle = (list: string[], key: string) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
export const toggleDone = (key: string) => write({ ...read(), done: toggle(read().done, key) });
export const toggleMeal = (key: string) => write({ ...read(), meals: toggle(read().meals, key) });
export const toggleGrocery = (key: string) => write({ ...read(), groceries: toggle(read().groceries, key) });
export const addWeight = (kg: number) => {
  const s = read();
  const d = dayKey(new Date());
  write({ ...s, weights: [...s.weights.filter((w) => w.d !== d), { d, kg }].sort((a, b) => a.d.localeCompare(b.d)) });
};
export const addCheckin = (week: string, rating: number, note: string) => {
  const s = read();
  write({ ...s, checkins: [...s.checkins.filter((c) => c.week !== week), { week, rating, note }] });
};
export const sendMessage = (text: string) => {
  const s = read();
  write({ ...s, messages: [...s.messages, { at: Date.now(), text }] });
};
export const markRead = () => {
  if (!read().read) write({ ...read(), read: true });
};
export const resetDemo = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  cache = null;
  listeners.forEach((l) => l());
};

/** "Today" for the dashboard. Empty on the server, so pages render a quiet placeholder first and never mismatch. */
const noop = () => () => {};
export const useToday = (): Date | null => {
  const key = useSyncExternalStore(noop, () => dayKey(new Date()), () => "");
  if (!key) return null;
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export { weekdayIndex };
