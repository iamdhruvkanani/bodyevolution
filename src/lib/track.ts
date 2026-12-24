"use client";

import { useSyncExternalStore } from "react";
import { countStep } from "@/lib/count";

/**
 * VISITOR STATISTICS. track() goes to two places: our own count for the admin's Reports
 * (count.ts), and Google Analytics 4. Google is off until NEXT_PUBLIC_GA_ID is set,
 * and then only for visitors who press Allow. Setup and how to read it: docs/TRACKING.md
 *
 * Rule: say WHAT step was reached, never what was typed. No names, health
 * answers, weights or message text may ever be passed to track().
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

type Events = {
  booking_step: { step: string };
  booking_pay: Record<string, never>;
  tool_result: { tool: string };
  tool_saved: { tool: string; via: "whatsapp" | "email" | "coach" };
  add_to_cart: { item: string };
  begin_checkout: Record<string, never>;
  checkout_pay: Record<string, never>;
  contact: { via: string };
  referral_opened: Record<string, never>;
};

type Win = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; [k: `ga-disable-${string}`]: boolean };
const KEY = "be-consent";
export type Consent = "yes" | "no" | null;

const listeners = new Set<() => void>();
let memory: Consent = null; // for private mode
export const consentNow = (): Consent => {
  try {
    const v = localStorage.getItem(KEY);
    return v === "yes" || v === "no" ? v : memory;
  } catch {
    return memory;
  }
};
export function setConsent(v: Consent) {
  memory = v;
  try {
    if (v) localStorage.setItem(KEY, v);
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode: remembered for this visit */
  }
  listeners.forEach((l) => l());
}
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
/** undefined on the server, so nothing flashes before the browser knows */
export const useConsent = (): Consent | undefined => useSyncExternalStore<Consent | undefined>(subscribe, consentNow, () => undefined);

const on = () => GA_ID !== "" && typeof window !== "undefined" && consentNow() === "yes";
/** The page address without anything after "?": a goal such as ?goal=pcos must not reach Google */
const cleanUrl = (url: string) => {
  try {
    const u = new URL(url);
    return u.origin + u.pathname;
  } catch {
    return "";
  }
};

function send(...args: unknown[]) {
  const w = window as unknown as Win;
  w.dataLayer ??= [];
  // Google's tag reads the arguments object itself, so this has to be a plain function
  w.gtag ??= function () {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag(...args);
}

let started = false;
export function startTracking() {
  if (!on()) return;
  (window as unknown as Win)[`ga-disable-${GA_ID}`] = false;
  if (started) return;
  started = true;
  send("js", new Date());
  send("config", GA_ID, { send_page_view: false, page_location: cleanUrl(location.href), page_referrer: cleanUrl(document.referrer), allow_google_signals: false, allow_ad_personalization_signals: false });
}
/** Off again: when consent is withdrawn, and always inside the client dashboard */
export function stopTracking() {
  if (GA_ID) (window as unknown as Win)[`ga-disable-${GA_ID}`] = true;
}
export function trackPage() {
  if (!on()) return;
  send("set", { page_location: cleanUrl(location.href), page_title: document.title });
  send("event", "page_view", { page_location: cleanUrl(location.href) });
}
export function track<K extends keyof Events>(name: K, data?: Events[K]) {
  countStep([name, ...Object.values((data ?? {}) as Record<string, string>)].join(":"));
  if (on() && started) send("event", name, data ?? {});
}
