"use client";

import Link from "@/i18n/Link";
import { features } from "@/config/features";
import { asksNotTo } from "@/lib/count";
import { GA_ID, setConsent, useConsent } from "@/lib/track";

/** Asks once. Both answers are equally easy, and nothing loads before Allow. */
export function ConsentBar() {
  return (
    <section aria-label="Visitor statistics" className="fixed inset-x-3 bottom-3 z-50 rounded-2xl bg-[#071c37] p-5 text-white shadow-[0_20px_50px_-15px_rgb(7_28_55/0.7)] sm:left-auto sm:right-5 sm:bottom-5 sm:w-[25rem]">
      <p className="leading-relaxed">May Google Analytics also count your visit, to see which pages help? Your answers and results are never included. <Link href="/privacy#cookies" className="underline underline-offset-4">Read more</Link></p>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button type="button" onClick={() => setConsent("no")} className="btn-brick btn-brick--ghost-light !min-h-11">No thanks</button>
        <button type="button" onClick={() => setConsent("yes")} className="btn-brick btn-brick--light !min-h-11">Allow</button>
      </div>
    </section>
  );
}

/** On the Privacy page: change your mind later */
export function CookieChoice() {
  const consent = useConsent();
  if ((!GA_ID && !features.countVisits) || consent === undefined) return null;
  // Our own count runs unless someone turns it off here or in their browser. Google waits for a yes.
  const on = consent === "yes" || (features.countVisits && consent !== "no");
  if (!GA_ID && asksNotTo()) return <p className="mt-5 border-l-2 border-accent pl-5 font-semibold">Your browser asks websites not to count visits, so yours are not counted.</p>;
  return (
    <div className="mt-5 flex flex-wrap items-center gap-4 border-l-2 border-accent pl-5">
      <p className="font-semibold">{on ? "Visitor statistics are on." : "Visitor statistics are off."}</p>
      <button type="button" onClick={() => setConsent(on ? "no" : GA_ID ? "yes" : null)} className="btn-brick btn-brick--outline !min-h-11">{on ? "Turn off" : "Turn on"}</button>
    </div>
  );
}
