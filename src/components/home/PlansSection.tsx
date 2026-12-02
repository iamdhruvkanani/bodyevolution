import Link from "next/link";
import { PlanBrowser } from "@/components/home/plans/PlanBrowser";
import { ArrowRight, Check, Download, Lock, Phone } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { whispers } from "@/content/quotes";
import { bundle, planTrust, saving } from "@/content/plans";

const trustIcons = { check: Check, download: Download, lock: Lock, phone: Phone };
const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/**
 * "Find your plan": goal tabs + plan cards, then a bundle offer and a trust row.
 * The hero's goal buttons select a tab here. Content: src/content/plans.ts
 */
export function PlansSection() {
  return (
    <Section id="plans" className="bg-surface py-16 md:py-24">
      <SectionHeading
        eyebrow="Diet plans"
        title="Find the plan that fits you."
        intro="Ready-made Indian meal plans for your goal. Open them online or download the PDF the moment you pay."
        verse={whispers.plans}
      />

      <PlanBrowser />

      {/* Bundle */}
      <div className="mt-12 grid items-center gap-8 rounded-2xl bg-panel p-6 text-white md:grid-cols-[1.2fr_0.8fr] md:p-10">
        <div>
          <p className="eyebrow !text-[#ef7873]">Bundle and save</p>
          <h3 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight text-balance md:text-4xl">{bundle.title}</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70 md:text-base">{bundle.body}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em]">
            <span className="rounded-[3px] border border-white/25 px-3 py-2">Diet plan</span>
            <span aria-hidden="true" className="text-[#ef7873]">+</span>
            <span className="rounded-[3px] border border-white/25 px-3 py-2">Workout program</span>
            <span aria-hidden="true" className="text-[#ef7873]">=</span>
            <span className="rounded-[3px] bg-accent px-3 py-2 text-white">One price</span>
          </div>
        </div>
        <div className="md:text-right">
          <p className="flex items-baseline gap-3 md:justify-end">
            <span className="font-display text-4xl font-extrabold leading-none md:text-5xl">{rupee(bundle.price)}</span>
            <span className="text-base text-white/55 line-through">{rupee(bundle.was)}</span>
          </p>
          <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#ef7873]">Save {saving(bundle)}%</p>
          <Link href="/diet-plans" className="btn-brick mt-6 !min-h-12 w-full md:w-auto md:!px-8">
            Build my bundle <ArrowRight width={16} height={16} />
          </Link>
        </div>
      </div>

      {/* Trust */}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {planTrust.map((t) => {
          const Icon = trustIcons[t.icon];
          return (
            <li key={t.label} className="flex items-center gap-3 text-sm font-semibold text-foreground/80">
              <span className="grid size-9 shrink-0 place-items-center rounded-[3px] bg-accent/12 text-accent-text">
                <Icon width={18} height={18} />
              </span>
              {t.label}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
