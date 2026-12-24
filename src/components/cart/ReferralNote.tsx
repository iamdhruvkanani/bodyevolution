"use client";

import { useEffect, useState } from "react";
import { Close, Gift, Info } from "@/components/ui/Icons";
import { referral } from "@/content/referral";
import { findCoupon } from "@/lib/cart";
import { setCoupon } from "@/lib/cart-store";
import { track } from "@/lib/track";

/** When someone arrives through a friend's link (?ref=CODE), puts the code in their cart and says so. */
export function ReferralNote() {
  const [state, setState] = useState<"good" | "bad" | null>(null);
  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("ref");
    if (!code) return;
    url.searchParams.delete("ref");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    const found = findCoupon(code);
    const good = !!found?.friend;
    if (good) {
      setCoupon(found.code);
      track("referral_opened");
    }
    const t = setTimeout(() => setState(good ? "good" : "bad"), 0);
    return () => clearTimeout(t);
  }, []);

  if (!state) return null;
  const Icon = state === "good" ? Gift : Info;
  return (
    <div role="status" className="hero-in fixed inset-x-3 top-31 z-40 sm:top-20 flex items-center gap-4 rounded-2xl bg-[#071c37] p-4 pl-5 text-white shadow-[0_20px_50px_-15px_rgb(7_28_55/0.7)] sm:left-auto sm:right-5 sm:w-[25rem] lg:top-26">
      <Icon width={26} height={26} className="shrink-0 text-[#ef7873]" />
      <p className="flex-1 leading-snug">{state === "good" ? `A friend sent you, so ₹${referral.friendGets} comes off your first program or membership.` : "This invite link is not valid any more. Ask your friend for a new one."}</p>
      <button type="button" onClick={() => setState(null)} className="grid size-11 shrink-0 place-items-center rounded-[3px] hover:bg-white/10"><Close width={18} height={18} /><span className="sr-only">Close</span></button>
    </div>
  );
}
