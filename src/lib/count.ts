"use client";

import { features } from "@/config/features";
import { splitLang } from "@/i18n/config";
import { consentNow } from "@/lib/track";

/**
 * OUR OWN VISIT COUNT, for Reports in the admin. No cookie and nothing saved in the browser.
 * It says which page was opened and for how long, never what comes after "?" and never what
 * was typed. What the server does with it: src/server/visits.ts and docs/TRACKING.md
 */
type Item = ["v", string] | ["s", string, number] | ["e", string];
let items: Item[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
let landed = false; // where they came from is sent once
const hostOf = (url: string) => {
  try {
    return new URL(url).host;
  } catch {
    return ""; // they typed the address
  }
};
/** Read at once, before a page tidies its own address. Only our own link names, and whether a friend's code was there. */
const landing = (() => {
  if (typeof window === "undefined") return undefined;
  const q = new URLSearchParams(location.search), host = hostOf(document.referrer);
  return { host: host === location.host ? "" : host, utm: q.get("utm_source") ?? "", tag: q.get("utm_campaign") ?? "", friend: q.has("ref") };
})();
let page = "", lang = "en", since = 0, seen = 0;

/** The browser itself can say so for its owner */
export const asksNotTo = () => navigator.doNotTrack === "1" || !!(navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl;
/** Not people who said no, not your own team, not robots */
export function counting() {
  if (typeof window === "undefined" || !features.countVisits || navigator.webdriver) return false;
  if (consentNow() === "no" || asksNotTo()) return false;
  try {
    return localStorage.getItem("be-staff") !== "1";
  } catch {
    return true;
  }
}

function flush() {
  clearTimeout(timer);
  timer = undefined;
  const go = items;
  items = [];
  if (!go.length || !counting()) return;
  const from = landed ? undefined : landing;
  landed = true;
  const w = window.innerWidth;
  // Plain text, not a Blob: the browser can lose a Blob when the page closes at the same moment
  navigator.sendBeacon?.("/count", JSON.stringify({ i: go, lang, dev: w < 640 ? "phone" : w < 1024 ? "tablet" : "computer", from }));
}
function add(item: Item) {
  items.push(item);
  timer ??= setTimeout(flush, 1200);
}

const pause = () => {
  if (since) seen += Date.now() - since;
  since = 0;
};
/** The time on this page so far. What is sent is added up on the server. */
function sayTime() {
  pause();
  const s = Math.min(1800, Math.round(seen / 1000));
  seen = 0;
  if (page && s > 0) items.push(["s", page, s]);
}

export function openPage(pathname: string) {
  if (!counting()) return;
  const at = splitLang(pathname);
  page = at.path;
  lang = at.lang;
  seen = 0;
  since = document.visibilityState === "visible" ? Date.now() : 0;
  add(["v", page]);
}
export function leavePage() {
  sayTime();
  page = "";
  if (items.length) timer ??= setTimeout(flush, 1200);
}
export function onHide() {
  if (document.visibilityState === "visible") {
    if (page) since = Date.now();
    return;
  }
  sayTime();
  flush();
}
/** Leaving for another website or closing the tab. The page can still say it is visible at this point. */
export function onLeave() {
  sayTime();
  flush();
}
/** A step someone reached. Called by track(). */
export function countStep(name: string) {
  if (page && counting()) add(["e", name]);
}
