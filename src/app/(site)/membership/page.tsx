import type { Metadata } from "next";
import Link from "next/link";
import { MembershipPricing } from "@/components/home/membership/MembershipPricing";
import { ReviewCard } from "@/components/home/reviews/ReviewCard";
import { BenefitsGrid, BillingSteps, H2, LibraryGrid, ValueCompare } from "@/components/membership-page/MembershipSections";
import { Accordion } from "@/components/ui/Accordion";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ArrowRight } from "@/components/ui/Icons";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { features } from "@/config/features";
import { faqs } from "@/content/faq";
import { perMonth, tiers } from "@/content/membership";
import { programs } from "@/content/programs";
import { statements } from "@/content/quotes";
import { reviews } from "@/content/reviews";

export const metadata: Metadata = {
  title: "Membership",
  description: `One membership, every workout program. New content every month, ${features.dietPlans ? "member-only diet plans, " : ""}weekly check-ins and priority support. Change or cancel any time.`,
  alternates: { canonical: "/membership" },
};

/** The Membership page. Plans, perks, trial and billing: src/content/membership.ts */
export default function MembershipPage() {
  const totalWeeks = programs.reduce((s, p) => s + p.weeks, 0);
  const cheapest = Math.min(...tiers.map(perMonth));
  const facts = [
    { v: String(programs.length), l: "Programs inside" },
    { v: String(totalWeeks), l: "Weeks of training" },
    { v: `₹${cheapest.toLocaleString("en-IN")}`, l: "Per month, from" },
  ];
  const memberReviews = reviews.filter((r) => r.product.toLowerCase().includes("membership"));
  const memberFaqs = faqs.filter((f) => f.category === "membership");

  return (
    <>
      <section className="relative overflow-hidden bg-surface">
        <VerseGhost verse={statements.mid.sa} className="-bottom-3 left-0 md:left-auto md:right-0" size="clamp(3rem, 6.4vw, 6rem)" />
        <div className="container-page relative grid gap-10 pb-24 pt-12 md:pb-32 md:pt-16 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Membership" }]} />
            <p className="eyebrow mt-6">Membership</p>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              Everything, <span className="text-accent">every month.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">
              One membership, the whole library. Every workout program, new content every month{features.dietPlans ? ", member-only diet plans" : ""} and weekly check-ins with your coach. Change or cancel any time.
            </p>
          </div>
          <div>
            <dl className="grid grid-cols-3 divide-x divide-line border-y border-line py-5 text-center">
              {facts.map((f) => (
                <div key={f.l} className="px-2">
                  <dd className="font-display text-3xl font-extrabold leading-none text-accent md:text-4xl">{f.v}</dd>
                  <dt className="mt-2 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">{f.l}</dt>
                </div>
              ))}
            </dl>
            <Link href="#plans" className="text-link mt-4">Choose your plan <ArrowRight width={16} height={16} /></Link>
          </div>
        </div>
      </section>

      <section id="plans" className="scroll-mt-28 bg-panel py-14 text-white md:py-20">
        <div className="container-page">
          <p className="eyebrow !text-[#ef7873]">Choose your plan</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">The longer you commit, the less you pay a month.</h2>
          <MembershipPricing className="mt-10" />
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <p className="eyebrow">Inside</p>
        <div className="mt-3"><H2>What every member gets.</H2></div>
        <BenefitsGrid />
      </section>

      <section className="bg-surface py-16 md:py-24">
        <div className="container-page">
          <p className="eyebrow">The library</p>
          <div className="mt-3"><H2>Every program, already included.</H2></div>
          <p className="mt-3 max-w-xl text-sm text-muted md:text-base">Tap any program to see its weeks, sessions and what you need. Members watch them all, and new programs join the library as we add them.</p>
          <LibraryGrid />
          <div className="mt-16">
            <H2>Does it pay for itself?</H2>
            <p className="mb-8 mt-3 max-w-xl text-sm text-muted md:text-base">Here is the honest sum, worked out from the prices on this site.</p>
            <ValueCompare />
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <p className="eyebrow">Billing</p>
        <div className="mt-3"><H2>Billing, plainly.</H2></div>
        <BillingSteps />
      </section>

      {(memberReviews.length > 0 || memberFaqs.length > 0) && (
        <section className="bg-surface py-16 md:py-24">
          <div className="container-page grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            {memberReviews.length > 0 && (
              <div>
                <H2>What members say.</H2>
                <div className="mt-8 space-y-4">{memberReviews.map((r) => <ReviewCard key={r.id} review={r} />)}</div>
              </div>
            )}
            {memberFaqs.length > 0 && (
              <div>
                <H2>Membership questions.</H2>
                <div className="mt-8"><Accordion items={memberFaqs} /></div>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="container-page py-14 md:py-20">
        <div className="flex flex-col gap-6 rounded-2xl bg-[#c53a37] p-8 text-white md:flex-row md:items-center md:justify-between md:p-12">
          <div>
            <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight md:text-4xl">Ready to start?</h2>
            <p className="mt-2 max-w-md text-sm text-white md:text-base">Pick a plan above, or talk to a coach first and we will help you choose.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="#plans" className="btn-brick btn-brick--light !min-h-14 sm:!px-8">Choose a plan <ArrowRight width={16} height={16} /></Link>
            <Link href="/book-consultation" className="btn-brick btn-brick--ghost-light !min-h-14 sm:!px-8">Book a consultation</Link>
          </div>
        </div>
      </section>
    </>
  );
}
