import { MembershipPricing } from "@/components/home/membership/MembershipPricing";
import { Calendar, Chart, Heart, Leaf, Play, Shield } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { benefits } from "@/content/membership";
import { whispers } from "@/content/quotes";

const icons = { play: Play, calendar: Calendar, leaf: Leaf, chart: Chart, heart: Heart, shield: Shield };

/**
 * Membership: what every member gets (listed once), then the three plans
 * compared by price per month, then reassurance. Content: src/content/membership.ts
 */
export function MembershipSection() {
  return (
    <Section id="membership" className="bg-panel py-16 text-white md:py-24">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <SectionHeading
          invert
          eyebrow="Membership"
          title="Everything, every month."
          intro="One membership, the whole library. New content every month, and you can change or cancel any time."
          verse={whispers.membership}
        />

        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:gap-x-8 sm:gap-y-6">
          {benefits.map((b) => {
            const Icon = icons[b.icon];
            return (
              <li key={b.title} className="flex items-start gap-3 sm:gap-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-[3px] bg-accent/20 text-[#ef7873] sm:size-10">
                  <Icon width={19} height={19} />
                </span>
                <span>
                  <span className="block font-display text-[0.85rem] font-bold leading-snug sm:text-[0.95rem]">{b.title}</span>
                  <span className="mt-0.5 hidden text-sm leading-relaxed text-white/65 sm:block">{b.body}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <MembershipPricing className="mt-12 md:mt-14" />
    </Section>
  );
}
