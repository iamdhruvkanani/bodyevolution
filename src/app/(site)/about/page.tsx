import type { Metadata } from "next";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { PageHero } from "@/components/ui/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Section } from "@/components/ui/Section";
import { coach } from "@/content/coach";
import { statements } from "@/content/quotes";

export const metadata: Metadata = {
  title: "About",
  description: `${coach.name} coaches at Body Evolution. Every plan starts with a one-to-one conversation.`,
  alternates: { canonical: "/about" },
};

/** Who is behind Body Evolution. Facts, photo and message: src/content/coach.ts (empty ones stay hidden). */
export default function AboutPage() {
  return (
    <>
      <PageHero crumb="About" title="A lifestyle, not a crash diet." intro="Body Evolution helps you eat and train in a way you can keep up, with a coach who knows you." verse={statements.open.sa} />
      <Section containerClassName="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20" className="pt-14 md:pt-20">
        <Photo src={coach.photo} alt={`Photo of ${coach.name}`} label="Coach photo coming soon" ratio="4/5" className="mx-auto w-full max-w-sm !rounded-2xl lg:max-w-none" />
        <div>
          <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">{coach.name}</h2>
          <p className="mt-2 font-semibold text-accent-text">{coach.role}</p>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{coach.intro}</p>
          {coach.message && <blockquote className="mt-6 max-w-xl text-xl font-semibold leading-relaxed">&ldquo;{coach.message}&rdquo;</blockquote>}
          {coach.facts.length > 0 && (
            <dl className="mt-8 grid max-w-xl gap-4 sm:grid-cols-2">
              {coach.facts.map(([k, v]) => <div key={k} className="border-t-2 border-accent pt-3"><dt className="text-sm text-muted">{k}</dt><dd className="mt-0.5 font-bold">{v}</dd></div>)}
            </dl>
          )}
          <h3 className="mt-12 font-display text-2xl font-extrabold">How we work</h3>
          <ul className="mt-5 max-w-xl divide-y divide-line border-y border-line">
            {coach.approach.map((a) => (
              <li key={a.title} className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <h4 className="font-display font-extrabold">{a.title}</h4>
                <p className="leading-relaxed text-muted">{a.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>
      <ConsultCta />
    </>
  );
}
