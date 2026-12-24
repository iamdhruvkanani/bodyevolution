import type { CSSProperties } from "react";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { PageHero } from "@/components/ui/PageHero";
import { ArrowRight } from "@/components/ui/Icons";
import { ResultCard } from "@/components/ui/ResultCard";
import { Section } from "@/components/ui/Section";
import { reviewsOn } from "@/content/client-reviews";
import { clientResults, resultsNote } from "@/content/client-results";
import Link from "@/i18n/Link";
import { alternatesFor } from "@/i18n/config";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/transformations", () => ({
  title: "Client results",
  description: "Before and after photos of Body Evolution clients, shared with their written permission.",
  alternates: alternatesFor("/transformations"),
}));

/**
 * Every before and after. Photos and names: src/content/client-results.ts
 * Once one real result is in, only real ones show. Until then: three empty slots (one on phones).
 */
export default function TransformationsPage() {
  const real = clientResults.filter((r) => r.before && r.after);
  const shown = real.length > 0 ? real : clientResults.slice(0, 3);
  return (
    <>
      <PageHero crumb="Results" title="Before and after." intro="Real clients, real change. Drag each photo to compare." verse="results" />
      <Section className="pt-12 md:pt-20">
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((r, i) => <li key={r.id} data-reveal="up" style={{ ["--i" as string]: i % 3 } as CSSProperties} className={real.length > 0 ? "" : ["", "hidden sm:block", "hidden lg:block"][i]}><ResultCard result={r} /></li>)}
        </ul>
        <p className="mt-8 text-sm text-muted">{resultsNote}</p>
        {reviewsOn() && <Link href="/reviews" className="text-link mt-6">Read the reviews <ArrowRight width={16} height={16} /></Link>}
      </Section>
      <ConsultCta verse="results.cta" title="Start your own." />
    </>
  );
}
