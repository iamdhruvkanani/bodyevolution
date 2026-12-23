"use client";

import Link from "@/i18n/Link";
import { useState } from "react";
import { ArrowRight, Check } from "@/components/ui/Icons";
import { monthlyPrice, perMonth, savingVsMonthly, tiers, type Tier } from "@/content/membership";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function TierCard({ tier, visible }: { tier: Tier; visible: boolean }) {
  const save = savingVsMonthly(tier);
  const featured = !!tier.featured;
  return (
    <article
      aria-label={`${tier.name} membership`}
      className={`plan-in relative flex-col rounded-2xl p-6 md:p-7 ${visible ? "flex" : "hidden md:flex"} ${
        featured
          ? "bg-accent text-white md:-translate-y-3 md:pb-9"
          : "border border-white/15 bg-white/[0.05]"
      }`}
    >
      {tier.badge && (
        <span
          className={`absolute -top-3 left-6 rounded-[3px] px-3 py-1 text-[0.6875rem] font-extrabold uppercase tracking-[0.12em] ${
            featured ? "bg-white text-[#071c37]" : "bg-accent text-white"
          }`}
        >
          {tier.badge}
        </span>
      )}

      <h3 className="font-display text-lg font-extrabold tracking-tight">{tier.name}</h3>

      <p className="mt-5 flex items-baseline gap-2">
        <span className="font-display text-5xl font-extrabold leading-none">{rupee(perMonth(tier))}</span>
        <span className={`text-sm font-semibold ${featured ? "text-white/85" : "text-white/60"}`}>/ month</span>
        {tier.months > 1 && (
          <span className={`text-sm line-through ${featured ? "text-white/65" : "text-white/40"}`}>{rupee(monthlyPrice())}</span>
        )}
      </p>
      <p className={`mt-2 text-sm ${featured ? "text-white/90" : "text-white/65"}`}>
        {tier.billed}: <span className="font-bold text-white">{rupee(tier.price)}</span>
      </p>
      {save > 0 ? (
        <p className={`mt-2 text-xs font-extrabold uppercase tracking-[0.12em] ${featured ? "text-white" : "text-[#ef7873]"}`}>Save {save}% vs monthly</p>
      ) : (
        <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.12em] text-white/45">Most flexible</p>
      )}

      <ul className="mt-6 space-y-2.5 border-t border-white/15 pt-5 text-sm">
        {tier.extras.map((x) => (
          <li key={x} className="flex items-start gap-2.5">
            <Check width={16} height={16} className="mt-0.5 shrink-0" />
            {x}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-8">
      <Link
        href={`/cart?membership=${tier.id}`}
        className={`btn-brick !min-h-12 w-full ${featured ? "!bg-white !text-[#071c37] [&::before]:!bg-[#071c37] hover:!text-white" : ""}`}
      >
        Join {tier.name.toLowerCase()} <ArrowRight width={16} height={16} />
      </Link>
      </div>
    </article>
  );
}

/**
 * The three plans, compared. Desktop: side by side, each led by its price per
 * month. Phones: a Monthly / Quarterly / Yearly switch that shows one compact
 * card at a time, so nothing stacks into a long scroll.
 */
export function PricingCards() {
  const [picked, setPicked] = useState<Tier["id"]>(tiers.find((t) => t.featured)?.id ?? tiers[0].id);

  return (
    <div>
      {/* Phone switch */}
      <div role="radiogroup" aria-label="Choose a plan" className="mb-6 grid grid-cols-3 gap-2 md:hidden">
        {tiers.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={picked === t.id}
            onClick={() => setPicked(t.id)}
            className="min-h-12 rounded-[3px] border border-white/25 px-2 font-display text-[0.75rem] font-extrabold uppercase tracking-[0.08em] text-white transition-colors aria-checked:border-white aria-checked:bg-white aria-checked:text-[#071c37]"
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="grid items-stretch gap-6 pt-3 md:grid-cols-3">
        {tiers.map((t) => (
          <TierCard key={t.id} tier={t} visible={picked === t.id} />
        ))}
      </div>
    </div>
  );
}
