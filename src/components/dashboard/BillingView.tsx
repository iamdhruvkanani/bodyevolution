"use client";

import Link from "next/link";
import { useState } from "react";
import { Card, DashHeading, Skeleton } from "@/components/dashboard/ui";
import { ArrowRight, Download } from "@/components/ui/Icons";
import { features } from "@/config/features";
import { orders, owned } from "@/content/demo-client";
import { tiers } from "@/content/membership";
import { addDays, fmtDate } from "@/lib/demo";
import { useToday } from "@/lib/demo-store";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Billing: the membership, how to change or cancel it, and past orders. */
export function BillingView() {
  const now = useToday();
  const [confirm, setConfirm] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [receipt, setReceipt] = useState<string | null>(null);
  if (!now) return <Skeleton />;
  const m = owned.membership;
  const tier = tiers.find((t) => t.id === m.tier)!;
  const renews = addDays(now, m.renewsInDays);

  return (
    <>
      <DashHeading title="Billing" sub="Your membership and everything you have bought." />

      <div className="grid items-start gap-6 xl:grid-cols-[1.1fr_1fr]">
        <div className="rounded-2xl bg-panel p-6 text-white shadow-card md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow !text-[#ef7873]">Membership</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold">{tier.name}</h2>
            </div>
            <span className={`rounded-[3px] px-2.5 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.12em] ${cancelled ? "bg-white/15" : "bg-[#1a9a4a] text-white"}`}>{cancelled ? "Ends " + fmtDate(renews, { day: "numeric", month: "short" }) : m.status}</span>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-white/60">Price</dt><dd className="mt-1 font-display text-xl font-extrabold">{rupee(tier.price)}</dd><dd className="text-xs text-white/60">{tier.billed}</dd></div>
            <div><dt className="text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-white/60">{cancelled ? "Access until" : "Renews on"}</dt><dd className="mt-1 font-display text-xl font-extrabold">{fmtDate(renews)}</dd><dd className="text-xs text-white/60">{cancelled ? "No further charges" : "We email you before"}</dd></div>
          </dl>

          {!cancelled && !confirm && (
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/membership" className="btn-brick btn-brick--light !min-h-12">Change plan <ArrowRight width={16} height={16} /></Link>
              <button type="button" onClick={() => setConfirm(true)} className="btn-brick btn-brick--ghost-light !min-h-12">Cancel membership</button>
            </div>
          )}
          {confirm && !cancelled && (
            <div role="alertdialog" aria-label="Confirm cancellation" className="mt-7 rounded-xl border border-white/20 bg-white/[0.06] p-5">
              <p className="font-display text-lg font-extrabold">Cancel your membership?</p>
              <p className="mt-1.5 text-sm text-white/75">You keep full access until {fmtDate(renews)}. You will not be charged again, and you can rejoin any time.</p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => { setCancelled(true); setConfirm(false); }} className="btn-brick !min-h-12">Yes, cancel at renewal</button>
                <button type="button" onClick={() => setConfirm(false)} className="btn-brick btn-brick--ghost-light !min-h-12">Keep my membership</button>
              </div>
            </div>
          )}
          {cancelled && <p role="status" className="mt-7 rounded-xl bg-white/10 p-4 text-sm">Preview only: nothing was cancelled. In the real app this stops the renewal and emails you a confirmation.</p>}
        </div>

        <Card>
          <h2 className="font-display text-lg font-extrabold">Included in your membership</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {["Every workout program", "New content every month", ...(features.dietPlans ? ["Member-only diet plans"] : []), "Weekly check-ins", "Priority support"].map((t) => <li key={t} className="flex items-center gap-2.5"><span aria-hidden="true" className="size-1.5 shrink-0 rounded-[1px] bg-accent" />{t}</li>)}
          </ul>
        </Card>
      </div>

      <h2 className="mb-4 mt-10 font-display text-xl font-extrabold">Orders</h2>
      <Card className="!p-0 overflow-hidden">
        <ul className="divide-y divide-line">
          {orders.map((o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 md:px-6">
              <div className="min-w-0">
                <p className="font-display text-base font-extrabold">{o.items.join(", ")}</p>
                <p className="mt-0.5 text-xs text-muted">{o.id} · {fmtDate(addDays(now, -o.daysAgo))}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-display text-lg font-extrabold tabular-nums">{rupee(o.amount)}</span>
                <button type="button" onClick={() => setReceipt(o.id)} className="flex min-h-10 items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.1em] text-accent-text hover:underline"><Download width={14} height={14} />Receipt</button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      {receipt && <p role="status" className="mt-3 text-xs text-muted">Preview only: receipt {receipt} will be a downloadable invoice once orders are stored.</p>}
    </>
  );
}
