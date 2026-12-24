"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { leavePage, onHide, onLeave, openPage } from "@/lib/count";

/** Counts public pages for Reports in the admin. Draws nothing. */
export function Counter() {
  const path = usePathname();
  useEffect(() => {
    openPage(path);
    return leavePage;
  }, [path]);
  useEffect(() => {
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onLeave);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onLeave);
    };
  }, []);
  return null;
}
