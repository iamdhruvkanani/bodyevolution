import Link from "next/link";
import { membershipBenefits, sampleMemberships } from "@/content/home";
import { Check } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Section } from "@/components/ui/Section";
import { quotes } from "@/content/quotes";

export function MembershipTeaser() {
  return (
    <Section id="membership" verse={quotes.membership} tone="onDark" className="bg-panel py-16 text-white md:py-24">
        <SectionHeading invert eyebrow="Membership" title="Everything, every month." intro="The full video library, new monthly content and member-only plans. Renews automatically; cancel any time." verse={quotes.membership} />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {sampleMemberships.map((m) => (
            <div key={m.name} className={`relative rounded-3xl p-7 ${m.featured ? "bg-accent text-white md:-translate-y-3" : "border border-white/15 bg-white/[0.04]"}`}>
              {m.featured && <span className="absolute -top-3 left-7 rounded-full bg-white px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#071c37]">Most popular</span>}
              <h3 className="font-display text-lg font-bold">{m.name}</h3>
              <p className="mt-4"><span className="font-display text-4xl font-extrabold">₹{m.price.toLocaleString("en-IN")}</span><span className={`ml-2 text-sm ${m.featured ? "text-white/85" : "text-white/60"}`}>/ {m.per}</span></p>
              <p className={`mt-1 text-sm font-semibold ${m.featured ? "text-white" : "text-[#ef7873]"}`}>{m.note}</p>
              <ul className="mt-6 space-y-3 text-sm">
                {membershipBenefits.map((b) => (
                  <li key={b} className="flex items-start gap-2"><Check width={18} height={18} className="mt-0.5 shrink-0" />{b}</li>
                ))}
              </ul>
              <Link href="/membership" className={`btn mt-8 w-full ${m.featured ? "bg-white !text-[#071c37] hover:bg-white/90" : "btn-primary"}`}>Choose {m.name}</Link>
            </div>
          ))}
        </div>
    </Section>
  );
}
