import type { Metadata } from "next";
import Link from "@/i18n/Link";
import { BundleBanner } from "@/components/home/plans/BundleBanner";
import { PlanTrust } from "@/components/home/plans/PlanTrust";
import { DietPlansBrowser } from "@/components/plans-page/DietPlansBrowser";
import { ArrowRight } from "@/components/ui/Icons";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { VerseWhisper } from "@/components/ui/VerseWhisper";
import { goals, plans } from "@/content/plans";
import { whispers } from "@/content/quotes";
import { alternatesFor } from "@/i18n/config";

export const metadata: Metadata = {
  title: "Diet plans",
  description: "Ready-made Indian diet plans for fat loss, muscle gain, PCOS and diabetes-friendly eating. Veg or non-veg. Instant access after payment.",
  alternates: alternatesFor("/diet-plans"),
};

/** The Diet Plans catalogue. Plans: src/content/plans.ts. Filters: DietPlansBrowser. */
export default function DietPlansPage() {
  const weeks = plans.map((p) => p.weeks);
  const facts = [
    { v: String(plans.length), l: "Plans" },
    { v: String(goals.length), l: "Goals covered" },
    { v: `${Math.min(...weeks)}–${Math.max(...weeks)}`, l: "Weeks long" },
  ];
  return (
    <>
      <section className="bg-surface">
        <div className="container-page grid gap-10 py-12 md:py-16 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Diet plans" }]} />
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="eyebrow">Diet plans</p>
              <i aria-hidden="true" className="hidden h-3 w-px bg-line-strong sm:block" />
              <VerseWhisper verse={whispers.plans} />
            </div>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              Eat for your goal, <span className="text-accent">the Indian way.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">
              Ready-made meal plans built around dal, roti, sabzi and the food you already cook. Pick your goal, choose veg or non-veg, and start the moment you pay.
            </p>
          </div>

          <div>
            <dl className="grid grid-cols-3 divide-x divide-line border-y border-line py-5 text-center">
              {facts.map((f) => (
                <div key={f.l} className="px-2">
                  <dd className="order-1 font-display text-3xl font-extrabold leading-none text-accent md:text-4xl">{f.v}</dd>
                  <dt className="mt-2 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">{f.l}</dt>
                </div>
              ))}
            </dl>
            <Link href="/book-consultation" className="text-link mt-4">
              Not sure which? Talk to a coach <ArrowRight width={16} height={16} />
            </Link>
          </div>
        </div>
      </section>

      <DietPlansBrowser />

      <section className="bg-surface py-14 md:py-20">
        <div className="container-page">
          <BundleBanner className="" />
          <PlanTrust className="mt-8" />
        </div>
      </section>
    </>
  );
}
