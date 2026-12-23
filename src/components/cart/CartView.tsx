"use client";

import Image from "next/image";
import { useT } from "@/i18n/client";
import Link from "@/i18n/Link";
import { AddFromQuery } from "@/components/cart/AddFromQuery";
import { ProgramTile } from "@/components/programs-page/ProgramTile";
import { OrderSummary } from "@/components/cart/OrderSummary";
import { Steps } from "@/components/cart/Steps";
import { DietMark } from "@/components/home/plans/DietMark";
import { RiseText } from "@/components/motion/RiseText";
import { ArrowRight, Check, Download, Lock } from "@/components/ui/Icons";
import { Bricks } from "@/components/ui/Bricks";
import { features } from "@/config/features";
import { bundle } from "@/content/plans";
import { programs } from "@/content/programs";
import { tiers } from "@/content/membership";
import { addItem, removeItem, setDiet, useCart } from "@/lib/cart-store";
import { track } from "@/lib/track";
import { findCoupon, priceCart, type Line } from "@/lib/cart";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function LineCard({ line }: { line: Line }) {
  const it = line.item;
  const t = useT();
  return (
    <li className="flex gap-4 border-b border-line pb-5 sm:gap-6">
      <Link href={line.href} tabIndex={-1} aria-hidden="true" className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-panel sm:size-32">
        {line.image ? (
          <Image src={line.image} alt="" fill sizes="112px" className="object-cover" style={{ objectPosition: line.position }} />
        ) : (
          <span className="absolute inset-0 grid place-items-center" style={{ background: "radial-gradient(70% 90% at 80% 10%, rgb(219 70 66 / 0.5), transparent 70%), #0e2d54" }}>
            <Bricks />
          </span>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={line.href} className="font-display text-lg font-extrabold leading-snug hover:text-accent-text sm:text-2xl">{line.name}</Link>
            <p className="mt-1 text-sm text-muted">{line.meta}</p>
          </div>
          <div className="shrink-0 text-right">
            {line.included ? (
              <>
                <p className="font-display text-lg font-extrabold text-[var(--success)]">Included</p>
                <p className="text-xs text-muted line-through">{rupee(line.price)}</p>
              </>
            ) : (
              <p className="font-display text-lg font-extrabold tabular-nums sm:text-2xl">{rupee(line.price)}</p>
            )}
          </div>
        </div>

        {line.included && <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-[var(--success)]"><Check width={14} height={14} />Your membership covers this program, so you do not pay for it.</p>}

        {it.kind === "plan" && line.dietOptions && line.dietOptions.length > 1 && (
          <div role="radiogroup" aria-label={`Food style for ${line.name}`} className="mt-3 flex flex-wrap gap-2">
            {line.dietOptions.map((d) => (
              <button key={d} type="button" role="radio" aria-checked={it.diet === d} onClick={() => setDiet(it.id, d)} className="chip !min-h-9 !px-3 text-[0.75rem] aria-checked:!border-accent aria-checked:!bg-accent aria-checked:!text-white">
                <DietMark kind={d} decorative />
                {d === "veg" ? "Veg" : "Non-veg"}
              </button>
            ))}
          </div>
        )}

        <button type="button" onClick={() => removeItem(line.key)} aria-label={t("Remove {name} from your cart", { name: t(line.name) })} className="mt-3 min-h-9 text-sm font-semibold text-muted underline-offset-4 transition-colors hover:text-accent-text hover:underline">
          Remove
        </button>
      </div>
    </li>
  );
}

/** The cart page body: items, nudges and the order summary. State lives in cart-store. */
export function CartView() {
  const cart = useCart();
  const stale = cart.coupon && !findCoupon(cart.coupon);
  const priced = priceCart(cart.items, stale ? null : cart.coupon);
  const count = priced.lines.length;

  const hasPlan = cart.items.some((i) => i.kind === "plan");
  const paidPrograms = priced.lines.filter((l) => l.item.kind === "program" && !l.included);
  const showBundle = hasPlan && paidPrograms.length === 0 && !priced.hasMembership;
  const programTotal = paidPrograms.reduce((s, l) => s + l.price, 0);
  const yearly = tiers.find((t) => t.id === "yearly")!;
  const showMember = !priced.hasMembership && paidPrograms.length >= 2 && programTotal > yearly.price * 0.6;

  return (
    <div className="container-page pb-28 pt-8 md:pt-10 lg:pb-16">
      <AddFromQuery />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="hero-rise font-display text-4xl font-extrabold tracking-tight md:text-6xl"><RiseText text="Your cart" /></h1>
          <p className="mt-2 text-sm text-muted" aria-live="polite">{count === 0 ? "It is empty for now." : `${count} ${count === 1 ? "item" : "items"}`}</p>
        </div>
        {count > 0 && <Steps current={1} />}
      </div>

      {count === 0 ? (
        <div className="mt-10 border-t border-line pt-10 md:mt-14 md:pt-14">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-4xl">Good places to start</h2>
            <Link href="/membership" className="text-link">Or get them all with a membership <ArrowRight width={16} height={16} /></Link>
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 md:mt-8 md:gap-6 lg:grid-cols-3 sm:max-lg:[&>li:last-child]:hidden">
            {programs.slice(0, 3).map((p, i) => <ProgramTile key={p.id} program={p} i={i} />)}
          </ul>
          {features.dietPlans && <Link href="/diet-plans" className="btn-brick mt-8">Browse diet plans <ArrowRight width={16} height={16} /></Link>}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)] lg:gap-12">
          <div className="min-w-0">
            <ul className="space-y-5">{priced.lines.map((l) => <LineCard key={l.key} line={l} />)}</ul>

            {showBundle && (
              <div className="mt-6 rounded-2xl bg-panel p-6 text-white">
                <p className="eyebrow !text-[#ef7873]">Bundle and save</p>
                <h2 className="mt-2 font-display text-xl font-extrabold">Add a workout program.</h2>
                <p className="mt-1.5 text-sm text-white/70">A diet plan plus a program is {rupee(bundle.price)} when that is less than buying them apart.</p>
                <ul className="mt-4 grid gap-2 sm:grid-cols-3">
                  {programs.slice(0, 3).map((p) => (
                    <li key={p.id} className="rounded-[3px] border border-white/15 p-3">
                      <p className="text-sm font-bold leading-snug">{p.name}</p>
                      <p className="mt-0.5 text-xs text-white/60">{rupee(p.price)}</p>
                      <button type="button" onClick={() => addItem({ kind: "program", id: p.id })} className="mt-2 min-h-9 text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-[#ef7873] hover:underline">Add to cart</button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {showMember && (
              <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-line-strong p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-extrabold">Buying several programs?</h2>
                  <p className="mt-1 text-sm text-muted">A {yearly.name.toLowerCase()} membership is {rupee(yearly.price)} and includes all {programs.length}. Programs in your cart then become free.</p>
                </div>
                <button type="button" onClick={() => addItem({ kind: "membership", id: "yearly" })} className="btn-brick shrink-0">Add yearly membership</button>
              </div>
            )}

            <Link href={features.dietPlans ? "/diet-plans" : "/workout-programs"} className="text-link mt-6">Keep shopping</Link>
          </div>

          <div className="min-w-0 lg:sticky lg:top-28">
            <OrderSummary priced={priced}>
              <Link href="/checkout" onClick={() => track("begin_checkout")} className="btn-brick !min-h-14 w-full">Checkout <ArrowRight width={16} height={16} /></Link>
              <ul className="mt-5 space-y-2.5 text-sm">
                <li className="flex items-center gap-2.5"><Check width={16} height={16} className="shrink-0 text-accent" />Instant access after payment</li>
                {features.dietPlans && <li className="flex items-center gap-2.5"><Download width={16} height={16} className="shrink-0 text-accent" />Plans as an online view and a PDF</li>}
                <li className="flex items-center gap-2.5"><Lock width={16} height={16} className="shrink-0 text-accent" />Secure checkout with Razorpay</li>
              </ul>
            </OrderSummary>
          </div>
        </div>
      )}

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background/95 px-5 py-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-4">
            <p className="leading-tight"><span className="block text-xs text-muted">Total</span><span className="block font-display text-2xl font-extrabold tabular-nums">{rupee(priced.total)}</span></p>
            <Link href="/checkout" onClick={() => track("begin_checkout")} className="btn-brick !min-h-12 flex-1 !px-4">Checkout <ArrowRight width={15} height={15} /></Link>
          </div>
        </div>
      )}
    </div>
  );
}
