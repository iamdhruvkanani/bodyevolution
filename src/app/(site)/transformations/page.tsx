import type { Metadata } from "next";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { PageHero } from "@/components/ui/PageHero";
import { ResultCard } from "@/components/ui/ResultCard";
import { Section } from "@/components/ui/Section";
import { clientResults, resultsNote } from "@/content/client-results";
import { whispers } from "@/content/quotes";

export const metadata: Metadata = {
  title: "Client results",
  description: "Before and after photos of Body Evolution clients, shared with their written permission.",
  alternates: { canonical: "/transformations" },
};

/** Every before and after. Photos and names: src/content/client-results.ts */
export default function TransformationsPage() {
  return (
    <>
      <PageHero crumb="Results" title="Before and after." intro="Real clients, real change. Drag each photo to compare." verse={whispers.transformations.sa} />
      <Section className="pt-12 md:pt-16">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {clientResults.map((r) => <li key={r.id} data-reveal="up"><ResultCard result={r} /></li>)}
        </ul>
        <p className="mt-10 text-sm text-muted">{resultsNote}</p>
      </Section>
      <ConsultCta title="Start your own." />
    </>
  );
}
