"use client";

import Link from "@/i18n/Link";
import { useT } from "@/i18n/client";
import { useState } from "react";
import { Bar, DashHeading, Skeleton, order } from "@/components/dashboard/ui";
import { ArrowRight, Download } from "@/components/ui/Icons";
import { orders, owned } from "@/content/demo-client";
import { tiers } from "@/content/membership";
import { addDays, fmtDate } from "@/lib/demo";
import { useToday } from "@/lib/demo-store";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Billing: the membership, how to change or cancel it, and past orders. */
export function BillingView() {
  const now = useToday();
  const t = useT();
  const [confirm, setConfirm] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [receipt, setReceipt] = useState<string | null>(null);
  if (!now) return <Skeleton />;
  const m = owned.membership;
  const tier = tiers.find((t) => t.id === m.tier)!;
  const renews = addDays(now, m.renewsInDays);

  const day = (d: Date) => fmtDate(d, { day: "numeric", month: "long" });
  const length = m.startedDaysAgo + m.renewsInDays;

  return (
    <>
      <DashHeading title="Billing" />

      <section aria-label="Membership" className="dash-in rounded-2xl bg-panel p-6 text-white md:p-9" style={order(1)}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{tier.name} membership</h2>
            <p className="mt-3 text-white/80 md:text-lg">{cancelled ? `Ends on ${day(renews)}. No further charges.` : `${rupee(tier.price)}, renews on ${day(renews)}. We email you before.`}</p>
          </div>
          {!cancelled && !confirm && (
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link href="/membership" className="btn-brick btn-brick--light !min-h-12">Change plan <ArrowRight width={16} height={16} /></Link>
              <button type="button" onClick={() => setConfirm(true)} className="btn-brick btn-brick--ghost-light !min-h-12">Cancel membership</button>
            </div>
          )}
        </div>
        <div className="mt-8"><Bar pct={(m.startedDaysAgo / length) * 100} label="Time used in this period" onDark /></div>
        <p className="mt-2.5 text-sm text-white/75">{m.renewsInDays} days left in this period</p>

        {confirm && !cancelled && (
          <div role="alertdialog" aria-label="Confirm cancellation" className="dash-in mt-7 rounded-xl border border-white/20 bg-white/[0.06] p-5 md:p-6">
            <p className="font-display text-xl font-extrabold">Cancel your membership?</p>
            <p className="mt-2 max-w-xl text-white/80">You keep full access until {day(renews)}. You will not be charged again, and you can rejoin any time.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button type="button" autoFocus onClick={() => setConfirm(false)} className="btn-brick btn-brick--light !min-h-12">Keep my membership</button>
              <button type="button" onClick={() => { setCancelled(true); setConfirm(false); }} className="btn-brick btn-brick--ghost-light !min-h-12">Yes, cancel at renewal</button>
            </div>
          </div>
        )}
        {cancelled && <p role="status" className="mt-7 rounded-xl bg-white/10 p-4">Preview only: nothing was cancelled. In the real app this stops the renewal and emails you a confirmation.</p>}
      </section>

      <h2 className="mt-10 font-display text-xl font-extrabold tracking-tight md:text-2xl">What you have bought</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {[...orders].sort((a, b) => a.daysAgo - b.daysAgo).map((o, i) => (
          <li key={o.id} className="dash-in flex items-center justify-between gap-4 py-4" style={order(i + 2)}>
            <div className="min-w-0">
              <p className="font-display text-lg font-extrabold leading-snug">{o.items.join(", ")}</p>
              <p className="mt-0.5 text-sm text-muted">{fmtDate(addDays(now, -o.daysAgo))}, order {o.id}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-x-8 sm:flex-row sm:items-center">
              <span className="font-display text-lg font-extrabold tabular-nums">{rupee(o.amount)}</span>
              <button type="button" onClick={() => setReceipt(o.id)} aria-label={t("Receipt for {name}", { name: o.items.map((i) => t(i)).join(", ") })} className="flex min-h-10 items-center gap-2 text-sm font-bold text-accent-text underline-offset-4 hover:underline"><Download width={16} height={16} />Receipt</button>
            </div>
          </li>
        ))}
      </ul>
      {receipt && <p role="status" className="mt-4 text-sm text-muted">Preview only: receipt {receipt} will be a downloadable invoice once orders are stored.</p>}
    </>
  );
}
