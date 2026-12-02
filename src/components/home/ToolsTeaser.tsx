import Link from "next/link";
import { ArrowRight } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { whispers } from "@/content/quotes";

export function ToolsTeaser() {
  return (
    <Section className="bg-surface py-16 md:py-24" containerClassName="grid items-center gap-10 md:grid-cols-2">
      <div>
        <SectionHeading
          eyebrow="Free tools"
          title="Know your numbers first."
          intro="Quick BMI, calorie and protein calculators. Get your result in seconds and a coach follows up if you want help."
          verse={whispers.tools}
        />
        <Link href="/free-tools" className="btn btn-primary mt-8">Try the calculators <ArrowRight width={18} height={18} /></Link>
      </div>
      {/* Static preview of the BMI calculator card */}
      <div className="rounded-3xl border border-line bg-card p-6 shadow-card md:p-8" aria-hidden="true">
        <p className="font-display text-lg font-bold">BMI calculator</p>
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div><p className="text-xs font-semibold text-muted">Height (cm)</p><div className="mt-1 rounded-xl border border-line-strong px-4 py-3 font-semibold">170</div></div>
          <div><p className="text-xs font-semibold text-muted">Weight (kg)</p><div className="mt-1 rounded-xl border border-line-strong px-4 py-3 font-semibold">72</div></div>
        </div>
        <div className="mt-6 flex items-center justify-between rounded-2xl bg-panel px-5 py-4 text-white">
          <span className="text-sm text-white/70">Your BMI</span>
          <span className="font-display text-3xl font-extrabold text-accent">24.9</span>
        </div>
      </div>
    </Section>
  );
}
