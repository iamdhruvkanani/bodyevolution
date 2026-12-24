"use client";

import { useState } from "react";
import { useMine } from "@/client/Mine";
import { DashHeading, order } from "@/components/dashboard/ui";
import { Check, Copy, Whatsapp } from "@/components/ui/Icons";
import { referral, referSteps, sampleCodes, sampleInvites } from "@/content/referral";
import { useLang, useT } from "@/i18n/client";
import { localPath } from "@/i18n/config";
import { whatsappLink } from "@/lib/share";

/** The client's own code: copy it, share it, and see who used it. Amounts: src/content/referral.ts */
export function ReferView() {
  const t = useT();
  const { sample } = useMine();
  const lang = useLang();
  const [copied, setCopied] = useState(false);
  const code = sampleCodes[0];
  const link = () => `${window.location.origin}${localPath("/", lang)}?ref=${code}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt(t("Copy your link"), link());
    }
  }
  function share() {
    window.open(whatsappLink(t("I train with Body Evolution. Use my link and get ₹{amount} off your first program or membership: {link}", { amount: referral.friendGets, link: link() })), "_blank", "noopener");
  }

  if (!sample) return <DashHeading title="Refer a friend" sub="Your code will appear here soon." />;
  return (
    <>
      <DashHeading title="Refer a friend" />
      <section className="dash-in rounded-2xl bg-panel p-6 text-white md:p-10" style={order(1)}>
        <h2 className="text-balance font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">₹{referral.friendGets} for them, ₹{referral.youGet} for you.</h2>
        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-stretch">
          <p className="flex min-h-14 items-center justify-between gap-6 rounded-[3px] border-2 border-dashed border-white/35 px-5 lg:min-w-72"><span className="text-white/75">Your code</span><strong translate="no" className="font-display text-2xl font-extrabold tracking-wide">{code}</strong></p>
          <button type="button" onClick={share} className="btn-brick !min-h-14 lg:!px-8"><Whatsapp width={19} height={19} />Share on WhatsApp</button>
          <button type="button" onClick={copy} className="btn-brick btn-brick--ghost-light !min-h-14 lg:!px-8">{copied ? <><Check width={18} height={18} strokeWidth={3} />Link copied</> : <><Copy width={18} height={18} />Copy link</>}</button>
        </div>
        <p role="status" className="sr-only">{copied ? "Link copied" : ""}</p>
        <p className="mt-5 text-sm text-white/65">Sample code and amounts. For a friend&apos;s first order, and not together with another coupon.</p>
      </section>

      <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
        {referSteps.map((s, i) => (
          <li key={s.title} className="dash-in" style={order(i + 2)}>
            <span className="grid size-9 place-items-center rounded-[3px] bg-accent font-display font-extrabold text-white">{i + 1}</span>
            <h3 className="mt-4 font-display text-xl font-extrabold">{s.title}</h3>
            <p className="mt-1.5 leading-relaxed text-muted">{s.body}</p>
          </li>
        ))}
      </ol>

      <h2 className="mt-14 font-display text-xl font-extrabold tracking-tight md:text-2xl">Your friends</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {sampleInvites.map((f, i) => (
          <li key={f.name} className="dash-in flex min-h-18 items-center justify-between gap-4 py-3" style={order(i + 5)}>
            <span><span translate="no" className="block font-display text-lg font-extrabold">{f.name}</span><span className="block text-sm text-muted">{f.state}</span></span>
            <span className={f.reward ? "font-display text-xl font-extrabold text-[var(--success)]" : "text-sm text-muted"}>{f.reward ? `+₹${f.reward}` : "Waiting"}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
