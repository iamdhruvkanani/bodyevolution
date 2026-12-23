"use client";

import { useState, type ReactNode } from "react";
import { setCoupon } from "@/lib/cart-store";
import { findCoupon, type Priced } from "@/lib/cart";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Totals, a coupon box and the main button (`children`). Used on the cart and checkout pages. */
export function OrderSummary({ priced, children, editableCoupon = true }: { priced: Priced; children: ReactNode; editableCoupon?: boolean }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  function apply() {
    const c = findCoupon(code);
    if (!code.trim()) return setMsg("Enter a code first.");
    if (!c) return setMsg("That code is not valid.");
    setCoupon(c.code);
    setCode("");
    setMsg(null);
  }

  const row = "flex items-baseline justify-between gap-4 text-sm";
  const saved = priced.included + priced.bundle + (priced.coupon?.amount ?? 0);
  return (
    <div className="rounded-2xl border border-line bg-card p-6 shadow-card">
      <h2 className="font-display text-xl font-extrabold">Order summary</h2>

      <dl className="mt-5 space-y-3">
        <div className={row}><dt className="text-muted">Subtotal</dt><dd className="font-semibold tabular-nums">{rupee(priced.subtotal)}</dd></div>
        {priced.included > 0 && <div className={row}><dt className="text-muted">Included in your membership</dt><dd className="font-semibold tabular-nums text-[var(--success)]">−{rupee(priced.included)}</dd></div>}
        {priced.bundle > 0 && <div className={row}><dt className="text-muted">Bundle saving</dt><dd className="font-semibold tabular-nums text-[var(--success)]">−{rupee(priced.bundle)}</dd></div>}
        {priced.coupon && (
          <div className={row}>
            <dt className="flex items-center gap-2 text-muted">
              {priced.coupon.friend ? "Friend's code" : "Coupon"}
              <span translate="no" className="inline-flex items-center gap-1.5 rounded-[2px] bg-[var(--success)]/12 px-1.5 py-0.5 text-[0.625rem] font-extrabold uppercase tracking-wider text-[var(--success)]">
                {priced.coupon.code}
                {editableCoupon && <button type="button" onClick={() => setCoupon(null)} aria-label={`Remove coupon ${priced.coupon.code}`} className="grid size-4 place-items-center rounded-[2px] hover:bg-[var(--success)]/20">×</button>}
              </span>
            </dt>
            <dd className="font-semibold tabular-nums text-[var(--success)]">−{rupee(priced.coupon.amount)}</dd>
          </div>
        )}
      </dl>

      <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-line pt-5">
        <span className="font-display text-base font-extrabold">Total</span>
        <span className="font-display text-3xl font-extrabold tabular-nums">{rupee(priced.total)}</span>
      </div>
      {saved > 0 && <p className="mt-1.5 text-right text-xs font-bold text-[var(--success)]">You save {rupee(saved)}</p>}

      {editableCoupon && !priced.coupon && (
        <div className="mt-5 border-t border-line pt-5">
          <label htmlFor="coupon" className="text-sm font-semibold">Have a coupon or a friend&apos;s code?</label>
          <div className="mt-2 flex gap-2">
            <input id="coupon" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setMsg(null); }} onKeyDown={(e) => e.key === "Enter" && apply()} autoComplete="off" placeholder="Enter code" aria-invalid={!!msg} aria-describedby={msg ? "coupon-msg" : undefined} className="min-h-11 min-w-0 flex-1 rounded-[3px] border border-line-strong bg-background px-3 text-sm uppercase outline-none focus:border-accent focus-visible:outline-offset-0 aria-invalid:border-accent" />
            <button type="button" onClick={apply} className="btn-brick !min-h-11 !px-4">Apply</button>
          </div>
          {msg && <p id="coupon-msg" role="alert" className="mt-1.5 text-xs font-semibold text-accent-text">{msg}</p>}
        </div>
      )}

      <div className="mt-6">{children}</div>
    </div>
  );
}
