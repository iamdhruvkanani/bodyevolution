"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect } from "react";
import { ConsentBar } from "@/components/analytics/Consent";
import { GA_ID, startTracking, stopTracking, trackPage, useConsent } from "@/lib/track";

/** Loads Google Analytics on public pages, once it is set up and the visitor agrees. See docs/TRACKING.md */
export function Analytics() {
  const consent = useConsent();
  const path = usePathname();
  useEffect(() => {
    if (consent !== "yes") return;
    startTracking();
    return stopTracking; // leaving the public site for the dashboard, or saying no
  }, [consent]);
  useEffect(() => {
    if (consent === "yes") trackPage();
  }, [consent, path]);

  if (!GA_ID) return null;
  if (consent === "yes") return <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />;
  return consent === null ? <ConsentBar /> : null;
}
