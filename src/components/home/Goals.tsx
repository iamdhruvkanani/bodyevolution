import Link from "next/link";
import { goals } from "@/content/home";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Chart, Dumbbell, Heart, Leaf } from "@/components/ui/Icons";

const icons = { chart: Chart, dumbbell: Dumbbell, heart: Heart, leaf: Leaf };
import { Section } from "@/components/ui/Section";
import { quotes } from "@/content/quotes";

export function Goals() {
  return (
    <Section verse={quotes.goals}>
        <SectionHeading eyebrow="Start with your goal" title="What do you want to change?" intro="Pick a goal and we'll show the plans built for it." verse={quotes.goals} />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {goals.map((g) => {
            const Icon = icons[g.icon];
            return (
              <li key={g.title}>
              <Link href="/diet-plans" className="group block h-full rounded-2xl border border-line bg-card p-6 shadow-card transition hover:-translate-y-1 hover:border-accent">
                <span className="grid size-12 place-items-center rounded-xl bg-accent text-on-accent"><Icon width={22} height={22} /></span>
                <h3 className="mt-5 font-display text-lg font-bold">{g.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{g.body}</p>
              </Link>
              </li>
            );
          })}
        </ul>
    </Section>
  );
}
