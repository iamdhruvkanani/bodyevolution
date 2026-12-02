"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { OrderSummary } from "@/components/cart/OrderSummary";
import { Steps } from "@/components/cart/Steps";
import { ArrowRight, Check, Lock } from "@/components/ui/Icons";
import { consents, nextSteps, paymentMethods, previewNotice } from "@/content/checkout";
import { tiers } from "@/content/membership";
import { findCoupon, priceCart } from "@/lib/cart";
import { useCart } from "@/lib/cart-store";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
/** Indian mobile: optional +91 or 0, then 10 digits starting 6 to 9 */
const mobileDigits = (v: string) => v.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
const mobileOk = (v: string) => /^[6-9]\d{9}$/.test(mobileDigits(v));

type Errors = Partial<Record<"name" | "email" | "mobile" | "terms" | "medical" | "renew", string>>;

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">{label}</label>
      <div className="mt-1.5">{children}</div>
      {error ? <p id={`${id}-err`} role="alert" className="mt-1.5 text-xs font-semibold text-accent-text">{error}</p> : hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
const input = "min-h-12 w-full rounded-[3px] border border-line-strong bg-background px-4 text-base outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus-visible:outline-offset-0 aria-invalid:border-accent";

function Check2({ id, checked, onChange, error, children }: { id: string; checked: boolean; onChange: (v: boolean) => void; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#db4642]" />
        <span>{children}</span>
      </label>
      {error && <p id={`${id}-err`} role="alert" className="mt-1.5 pl-8 text-xs font-semibold text-accent-text">{error}</p>}
    </div>
  );
}

/** Checkout: details, consents, the order summary and the pay step. Payment itself is not connected yet. */
export function CheckoutView() {
  const cart = useCart();
  const stale = cart.coupon && !findCoupon(cart.coupon);
  const priced = priceCart(cart.items, stale ? null : cart.coupon);
  const membership = priced.lines.find((l) => l.item.kind === "membership");
  const tier = membership && membership.item.kind === "membership" ? tiers.find((t) => t.id === membership.item.id) : undefined;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [terms, setTerms] = useState(false);
  const [medical, setMedical] = useState(false);
  const [renew, setRenew] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [preview, setPreview] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function validate(): Errors {
    const e: Errors = {};
    if (name.trim().length < 2) e.name = "Enter your full name.";
    if (!emailOk(email)) e.email = "Enter a valid email address.";
    if (!mobileOk(mobile)) e.mobile = "Enter a 10-digit Indian mobile number.";
    if (!terms) e.terms = "Please agree to continue.";
    if (!medical) e.medical = "Please confirm to continue.";
    if (tier && !renew) e.renew = "Please confirm the automatic renewal.";
    return e;
  }

  function submit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setPreview(false);
    const first = (["name", "email", "mobile", "terms", "medical", "renew"] as const).find((k) => e[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#c-${first}`)?.focus();
      return;
    }
    setPreview(true); // payment would start here once Razorpay is connected
  }

  if (priced.lines.length === 0) {
    return (
      <div className="container-page py-16 text-center md:py-24">
        <p className="font-display text-3xl font-extrabold">Nothing to check out.</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">Your cart is empty. Add a plan, program or membership first.</p>
        <Link href="/cart" className="btn-brick mt-7">Go to your cart</Link>
      </div>
    );
  }

  return (
    <div className="container-page pb-16 pt-8 md:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">Checkout</h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-muted"><Lock width={15} height={15} className="text-accent" />Secure checkout</p>
        </div>
        <Steps current={2} />
      </div>

      <form ref={formRef} onSubmit={submit} noValidate className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)] lg:gap-12">
        <div className="space-y-10">
          <section aria-labelledby="details-h">
            <h2 id="details-h" className="font-display text-xl font-extrabold">Your details</h2>
            <p className="mt-1 text-sm text-muted">We create your account with these details. You will sign in with a one-time code, so there is no password to remember.</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field id="c-name" label="Full name" error={errors.name}>
                  <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "c-name-err" : undefined} className={input} />
                </Field>
              </div>
              <Field id="c-email" label="Email" hint="Your receipt and sign-in link go here." error={errors.email}>
                <input id="c-email" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "c-email-err" : undefined} className={input} />
              </Field>
              <Field id="c-mobile" label="Mobile number" hint="Indian mobile, 10 digits." error={errors.mobile}>
                <div className="flex">
                  <span aria-hidden="true" className="grid min-h-12 place-items-center rounded-l-[3px] border border-r-0 border-line-strong bg-foreground/[0.05] px-3 text-sm font-bold text-muted">+91</span>
                  <input id="c-mobile" type="tel" inputMode="numeric" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/[^\d\s+-]/g, ""))} autoComplete="tel-national" aria-invalid={!!errors.mobile} aria-describedby={errors.mobile ? "c-mobile-err" : undefined} className={`${input} rounded-l-none`} />
                </div>
              </Field>
            </div>
          </section>

          {tier && (
            <section aria-labelledby="renew-h" className="rounded-2xl border border-line-strong p-6">
              <h2 id="renew-h" className="font-display text-lg font-extrabold">About your membership</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Your {tier.name.toLowerCase()} membership renews automatically every {tier.months === 1 ? "month" : `${tier.months} months`} at {rupee(tier.price)} until you cancel. We email you before each renewal, and you can cancel in your account at any time.
              </p>
              <div className="mt-4"><Check2 id="c-renew" checked={renew} onChange={setRenew} error={errors.renew}>I understand my membership renews automatically.</Check2></div>
            </section>
          )}

          <section aria-labelledby="agree-h">
            <h2 id="agree-h" className="font-display text-xl font-extrabold">Before you pay</h2>
            <div className="mt-5 space-y-4">
              <Check2 id="c-terms" checked={terms} onChange={setTerms} error={errors.terms}>
                I agree to the <Link href="/terms" className="font-semibold underline underline-offset-2 hover:text-accent-text">Terms of Service</Link> and <Link href="/privacy" className="font-semibold underline underline-offset-2 hover:text-accent-text">Privacy Policy</Link>.
              </Check2>
              <Check2 id="c-medical" checked={medical} onChange={setMedical} error={errors.medical}>{consents.medical}</Check2>
            </div>
          </section>

          <section aria-labelledby="pay-h">
            <h2 id="pay-h" className="font-display text-xl font-extrabold">Payment</h2>
            <p className="mt-1 text-sm text-muted">You choose how to pay on the next secure screen, powered by Razorpay. Your card details never touch our website.</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {paymentMethods.map((m) => <li key={m} className="rounded-[3px] border border-line-strong px-3 py-2 text-xs font-bold">{m}</li>)}
            </ul>

            {preview && (
              <div role="status" className="mt-6 rounded-2xl border border-accent bg-accent/10 p-5">
                <p className="flex items-center gap-2 font-display text-base font-extrabold"><Check width={18} height={18} className="text-accent" />Your details look good.</p>
                <p className="mt-1.5 text-sm text-foreground/80">{previewNotice}</p>
              </div>
            )}

            <ol className="mt-8 grid gap-5 sm:grid-cols-3">
              {nextSteps.map((s, i) => (
                <li key={s.title} className="border-t-2 border-accent pt-4">
                  <span className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-accent-text">Step {i + 1}</span>
                  <p className="mt-1 font-display text-base font-bold">{s.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{s.body}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="lg:sticky lg:top-28">
          <OrderSummary priced={priced} editableCoupon={false}>
            <button type="submit" className="btn-brick !min-h-14 w-full">Pay {rupee(priced.total)} <ArrowRight width={16} height={16} /></button>
            <p className="mt-3 text-center text-xs text-muted">By paying you confirm the details above.</p>
            <Link href="/cart" className="mt-3 flex min-h-11 items-center justify-center text-xs font-extrabold uppercase tracking-[0.1em] text-foreground/80 hover:text-accent-text">Edit cart</Link>
          </OrderSummary>

          <ul className="mt-5 space-y-3">
            {priced.lines.map((l) => (
              <li key={l.key} className="flex items-center gap-3 text-sm">
                <span className="relative size-10 shrink-0 overflow-hidden rounded-[3px] bg-panel">
                  {l.image && <Image src={l.image} alt="" fill sizes="40px" className="object-cover" style={{ objectPosition: l.position }} />}
                </span>
                <span className="min-w-0 flex-1 truncate font-semibold">{l.name}</span>
                <span className="shrink-0 tabular-nums text-muted">{l.included ? "Included" : rupee(l.price)}</span>
              </li>
            ))}
          </ul>
        </div>
      </form>
    </div>
  );
}
