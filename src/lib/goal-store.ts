import type { GoalId } from "@/content/plans";

/**
 * Which goal tab is selected in "Find your plan". A tiny external store so the
 * hero's goal buttons (a different part of the page) can change the tab, and so
 * the choice lives in the URL (?goal=pcos) and can be shared.
 *
 * Server and first client render always show "all"; the real value is read from
 * the URL right after hydration.
 */
export type Goal = GoalId | "all";

const VALID: Goal[] = ["all", "fat-loss", "muscle-gain", "pcos", "diabetes"];
let current: Goal = "all";
let ready = false;
const listeners = new Set<() => void>();

function init() {
  if (ready || typeof window === "undefined") return;
  ready = true;
  const g = new URLSearchParams(window.location.search).get("goal") as Goal | null;
  if (g && VALID.includes(g)) current = g;
}

export function subscribe(cb: () => void) {
  init();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
export const getGoal = (): Goal => {
  init();
  return current;
};
export const getServerGoal = (): Goal => "all";

export function setGoal(g: Goal) {
  current = g;
  listeners.forEach((l) => l());
  const url = new URL(window.location.href);
  if (g === "all") url.searchParams.delete("goal");
  else url.searchParams.set("goal", g);
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);
}
