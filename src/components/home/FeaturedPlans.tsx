import Link from "next/link";
import { samplePlans } from "@/content/home";
import { Badge } from "@/components/ui/Badge";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Section } from "@/components/ui/Section";
import { quotes } from "@/content/quotes";

export function FeaturedPlans() {
  return (
    <Section id="plans" verse={quotes.plans} className="bg-surface py-16 md:py-24">
        <SectionHeading eyebrow="Diet plans" title="Ready-made plans, ready today." intro="Open them online or download the PDF the moment you pay." verse={quotes.plans} />
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {samplePlans.map((p) => (
            <li key={p.name} className="overflow-hidden rounded-3xl border border-line bg-card shadow-card">
              <div className="relative">
                <Photo alt={`${p.name} meal preview`} label="Meal photo" ratio="16/10" className="!rounded-none" />
                {p.tag && <span className="absolute left-4 top-4"><Badge tone="accent">{p.tag}</Badge></span>}
              </div>
              <div className="p-6">
                <h3 className="font-display text-xl font-bold">{p.name}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone="soft">{p.goal}</Badge>
                  <Badge>{p.weeks} weeks</Badge>
                  <Badge>{p.diet}</Badge>
                </div>
                <div className="mt-6 flex items-end justify-between">
                  <p>
                    <span className="font-display text-3xl font-extrabold">₹{p.price.toLocaleString("en-IN")}</span>
                    <span className="ml-2 text-sm text-muted line-through">₹{p.was.toLocaleString("en-IN")}</span>
                  </p>
                  <Link href="/diet-plans" className="btn btn-primary !min-h-11 !px-5">View plan</Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
    </Section>
  );
}
