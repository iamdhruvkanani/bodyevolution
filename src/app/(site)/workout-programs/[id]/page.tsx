import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { JsonLd } from "@/components/JsonLd";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { RiseText } from "@/components/motion/RiseText";
import { ProgramPurchase } from "@/components/program-page/ProgramPurchase";
import { ProgramFit, ProgramPhases, WeekPlan } from "@/components/program-page/ProgramSections";
import { ProgramTile, programFacts } from "@/components/programs-page/ProgramTile";
import { AboutReviews } from "@/components/reviews/AboutReviews";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { levelDetails } from "@/content/program-detail";
import { breadcrumbData, shareCard } from "@/lib/seo";
import { programs } from "@/content/programs";
import { alternatesFor } from "@/i18n/config";
import { loadSite } from "@/server/site";

const later = { ["--d" as string]: "0.25s" } as CSSProperties;

type Params = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  await loadSite();
  return programs.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await loadSite();
  const { id } = await params;
  const p = programs.find((x) => x.id === id);
  if (!p) return { title: "Workout program" };
  return {
    title: p.name,
    description: `${p.blurb} A ${p.weeks}-week ${p.where} program, ${p.daysPerWeek} days a week. Instant access after payment.`,
    alternates: alternatesFor(`/workout-programs/${p.id}`),
    openGraph: shareCard(`program-${p.id}`, p.name),
  };
}

/** One program's page. Facts: src/content/programs.ts. Shared wording: src/content/program-detail.ts */
export default async function ProgramPage({ params }: Params) {
  const { id } = await params;
  const p = programs.find((x) => x.id === id);
  if (!p) notFound();

  const detail = levelDetails[p.level];
  const related = [...programs.filter((x) => x.id !== p.id && x.level === p.level), ...programs.filter((x) => x.id !== p.id && x.level !== p.level)].slice(0, 3);
  const facts = [
    [String(p.weeks), "weeks"],
    [String(p.daysPerWeek), "days a week"],
    [String(p.minutes), "minutes a session"],
  ];
  const need = p.where === "gym" ? "You need a gym." : p.equipment === "None" ? "You need no equipment." : `You need ${p.equipment === "Dumbbells" ? "dumbbells" : `a ${p.equipment.toLowerCase()}`}.`;

  return (
    <div className="pb-20 lg:pb-0">
      <JsonLd data={breadcrumbData([["Home", "/"], ["Workout programs", "/workout-programs"], [p.name, `/workout-programs/${p.id}`]])} />
      {/* The photo fills the opening and trails behind as you scroll */}
      <section className="relative overflow-clip bg-[#071c37] text-white">
        {/* On desktop it keeps to the right, so wide screens do not crop the person's head */}
        <div className="absolute inset-y-0 right-0 w-full lg:w-[64%]">
          {p.photo && <ParallaxPhoto by="hero" preload src={p.photo} distance={72} position={p.heroPosition ?? p.photoPosition} sizes="(min-width: 1024px) 64vw, 100vw" />}
          <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,#071c37_4%,rgb(7_28_55/0.72)_45%,rgb(7_28_55/0.25))] lg:bg-[linear-gradient(90deg,#071c37_1%,rgb(7_28_55/0.55)_32%,rgb(7_28_55/0.1)_70%)]" />
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#071c37] to-transparent" />
        <div className="container-page relative flex min-h-[30rem] flex-col pb-12 pt-8 md:min-h-[38rem] md:pb-20 md:pt-10">
          <Breadcrumb onDark items={[{ label: "Home", href: "/" }, { label: "Workout programs", href: "/workout-programs" }, { label: p.name }]} />
          <div className="mt-auto max-w-2xl pt-16">
            <p className="font-semibold text-white/85">{programFacts(p)}</p>
            <h1 className="hero-rise mt-2 font-display text-5xl font-extrabold leading-[1.02] tracking-tight md:text-7xl"><RiseText text={p.name} /></h1>
            <p className="hero-in mt-4 max-w-lg text-lg leading-relaxed text-white/85" style={later}>{p.blurb} {need}</p>
            <dl className="hero-in mt-8 flex gap-8 md:gap-12" style={later}>
              {facts.map(([v, l]) => <div key={l} className="flex flex-col-reverse"><dt className="mt-1 text-sm leading-tight text-white/80">{l}</dt><dd className="font-display text-4xl font-extrabold leading-none md:text-5xl">{v}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>

      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-14 py-10 md:py-20 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20">
        {/* The box comes first on phones; on desktop it climbs over the photo and stays in view */}
        <div className="lg:order-2 lg:-mt-60"><ProgramPurchase program={p} /></div>
        <div className="space-y-20 md:space-y-28">
          <WeekPlan program={p} />
          <ProgramPhases program={p} phases={detail.phases} />
          <ProgramFit goodFor={detail.goodFor} />
          <AboutReviews about={`program:${p.id}`} />
        </div>
      </div>

      <section className="bg-surface py-16 md:py-24">
        <div className="container-page">
          <h2 data-reveal="words" className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl"><RiseText text="More programs" /></h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-10 md:gap-6 lg:grid-cols-3 sm:max-lg:[&>li:last-child]:hidden">
            {related.map((r, i) => <ProgramTile key={r.id} program={r} i={i} />)}
          </ul>
        </div>
      </section>
      <ConsultCta verse="program.cta" title="Not sure it is the right level?" intro="Talk to your coach first. You will leave knowing which program fits, or with one built around you." />
    </div>
  );
}
