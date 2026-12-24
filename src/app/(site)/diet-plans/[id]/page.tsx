import type { Metadata } from "next";
import Link from "@/i18n/Link";
import { notFound, redirect } from "next/navigation";
import { features } from "@/config/features";
import { DietMark } from "@/components/home/plans/DietMark";
import { PlanCard } from "@/components/home/plans/PlanCard";
import { PlanCover } from "@/components/home/plans/PlanCover";
import { ReviewCard } from "@/components/home/reviews/ReviewCard";
import { Fit, H2, Includes, Phases, SampleDay } from "@/components/plan-page/PlanSections";
import { PlanPurchase } from "@/components/plan-page/PlanPurchase";
import { ArrowRight, Calendar, Clock, Leaf } from "@/components/ui/Icons";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { goalDetails } from "@/content/plan-detail";
import { goals, plans } from "@/content/plans";
import { reviews } from "@/content/reviews";
import { alternatesFor } from "@/i18n/config";
import { loadSite } from "@/server/site";

export async function generateStaticParams() {
  await loadSite();
  return plans.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/diet-plans/[id]">): Promise<Metadata> {
  await loadSite();
  const { id } = await params;
  const plan = plans.find((p) => p.id === id);
  if (!plan) return { title: "Diet plan" };
  return {
    title: plan.name,
    description: `${plan.forWho} A ${plan.weeks}-week Indian diet plan. Instant access after payment.`,
    alternates: alternatesFor(`/diet-plans/${plan.id}`),
  };
}

/** One plan's page. Facts: src/content/plans.ts. Shared wording: src/content/plan-detail.ts */
export default async function PlanPage({ params }: PageProps<"/diet-plans/[id]">) {
  if (!features.dietPlans) redirect("/book-consultation"); // switched off: see src/config/features.ts
  const { id } = await params;
  const plan = plans.find((p) => p.id === id);
  if (!plan) notFound();

  const goal = goals.find((g) => g.id === plan.goal)!;
  const detail = goalDetails[plan.goal];
  const planReviews = reviews.filter((r) => !r.sample && r.product === plan.name); // real buyers only
  const related = [...plans.filter((p) => p.id !== plan.id && p.goal === plan.goal), ...plans.filter((p) => p.id !== plan.id && p.goal !== plan.goal)].slice(0, 3);
  const facts = [
    { Icon: Calendar, v: `${plan.weeks} weeks` },
    { Icon: Clock, v: `${plan.sampleDay.length} meals a day` },
    { Icon: Leaf, v: plan.diet.length > 1 ? "Veg or non-veg" : plan.diet[0] === "veg" ? "Vegetarian" : "Non-vegetarian" },
  ];

  return (
    <div className="pb-24 lg:pb-0">
      <section className="container-page pt-8 md:pt-10">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Diet plans", href: "/diet-plans" }, { label: plan.name }]} />

        {/* Three blocks. Desktop: A and C stack on the left, B (buy box) runs the full height on the right so it stays in view.
            Phone: A, then B, then C, so the price and button sit right under the cover. */}
        <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-[1.45fr_0.85fr] lg:grid-rows-[auto_1fr] lg:gap-y-0">
          {/* A: header and cover */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-[3px] bg-accent/12 px-3 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.12em] text-accent-text">{goal.label}</span>
              <span className="flex items-center gap-1.5 rounded-[3px] border border-line-strong px-2 py-1.5">{plan.diet.map((d) => <DietMark key={d} kind={d} />)}</span>
            </div>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">{plan.name}</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">{plan.forWho}</p>

            <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold">
              {facts.map(({ Icon, v }) => (
                <li key={v} className="flex items-center gap-2.5"><Icon width={18} height={18} className="text-accent" />{v}</li>
              ))}
            </ul>

            <div className="mt-8 overflow-hidden rounded-2xl">
              <PlanCover plan={plan} />
            </div>
          </div>

          {/* B: buy box */}
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <PlanPurchase plan={plan} caution={detail.extraCaution} />
          </div>

          {/* C: the rest of the page */}
          <div className="space-y-16 lg:mt-16 lg:space-y-20">
            <Includes plan={plan} />
            <Phases plan={plan} phases={detail.phases} />
            <SampleDay plan={plan} />
            <Fit goodFor={detail.goodFor} />

            {planReviews.length > 0 && (
              <div>
                <H2>What buyers say</H2>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {planReviews.map((r) => <ReviewCard key={r.id} review={r} />)}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mt-16 bg-surface py-14 md:mt-24 md:py-20">
        <div className="container-page">
          <div className="flex flex-col gap-5 border-b border-line pb-10 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">Still deciding?</h2>
              <p className="mt-1.5 max-w-lg text-sm text-muted">A short consultation will tell you which plan fits, or build one around you.</p>
            </div>
            <Link href="/book-consultation" className="btn-brick !min-h-12 self-start md:self-auto">Book a consultation <ArrowRight width={16} height={16} /></Link>
          </div>

          <h2 className="mt-10 font-display text-2xl font-extrabold tracking-tight md:text-3xl">More diet plans</h2>
          <div className="mt-6">
            <SwipeRow label="Related diet plans" itemLabel="plan">
              {related.map((p, i) => <PlanCard key={p.id} plan={p} index={i} />)}
            </SwipeRow>
          </div>
          <Link href="/diet-plans" className="text-link mt-6">See all diet plans <ArrowRight width={16} height={16} /></Link>
        </div>
      </section>
    </div>
  );
}
