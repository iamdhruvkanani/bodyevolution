"use client";

import { useEffect, useState } from "react";

/**
 * True when the coach has written something the client has not opened yet, for the dot on the
 * phone's account icon. The website's pages are the same for everyone, so this asks after the page
 * is up, and only in a browser where someone has signed in ("be-in", see DashShell.tsx).
 */
export function useNews() {
  const [news, setNews] = useState(false);
  useEffect(() => {
    let at = 0;
    const ask = () => {
      if (document.visibilityState !== "visible" || Date.now() - at < 60_000 || matchMedia("(min-width: 640px)").matches) return;
      try {
        if (localStorage.getItem("be-in") !== "1") return setNews(false);
      } catch {
        return;
      }
      at = Date.now();
      fetch("/my-news").then((r) => r.json()).then((d: { unread: boolean }) => setNews(d.unread)).catch(() => {});
    };
    ask();
    document.addEventListener("visibilitychange", ask);
    return () => document.removeEventListener("visibilitychange", ask);
  }, []);
  return news;
}
