import { sampleTransformations } from "@/content/home";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Section } from "@/components/ui/Section";
import { quotes } from "@/content/quotes";

export function Transformations() {
  return (
    <Section verse={quotes.transformations}>
        <SectionHeading eyebrow="Real results" title="Proof that it works." intro="Shared with each client's permission." verse={quotes.transformations} />
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {sampleTransformations.map((t) => (
            <li key={t.name} className="rounded-3xl border border-line bg-card p-4 shadow-card">
              <div className="grid grid-cols-2 gap-2">
                <div className="relative"><Photo alt="Before" label="Before" ratio="3/4" className="!rounded-2xl" sizes="20vw" /><span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Before</span></div>
                <div className="relative"><Photo alt="After" label="After" ratio="3/4" className="!rounded-2xl" sizes="20vw" /><span className="absolute left-2 top-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">After</span></div>
              </div>
              <div className="px-2 pb-2 pt-5">
                <p className="font-display text-xl font-extrabold text-accent-text">{t.result}</p>
                <p className="mt-1 text-sm text-muted">{t.name} · {t.note}</p>
              </div>
            </li>
          ))}
        </ul>
    </Section>
  );
}
