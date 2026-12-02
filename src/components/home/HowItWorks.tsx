import { SectionHeading } from "@/components/ui/SectionHeading";

const steps = [
  { n: "01", title: "Choose your path", body: "Pick a diet plan, a workout program, or a membership that includes both." },
  { n: "02", title: "Get instant access", body: "Pay with UPI, card or net banking and start the same minute. No files to wait for." },
  { n: "03", title: "Track your progress", body: "Log weight, measurements and photos, and send weekly check-ins to your coach." },
];
import { Section } from "@/components/ui/Section";
import { quotes } from "@/content/quotes";

export function HowItWorks() {
  return (
    <Section id="how-it-works" verse={quotes.howItWorks} className="bg-surface py-16 md:py-24">
        <SectionHeading eyebrow="How it works" title="Three simple steps." verse={quotes.howItWorks} />
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="relative border-t-2 border-accent pt-6">
              <span className="font-display text-5xl font-extrabold text-accent/25">{s.n}</span>
              <h3 className="mt-2 font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
    </Section>
  );
}
