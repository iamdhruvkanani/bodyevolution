import Link from "next/link";
import { samplePrograms } from "@/content/home";
import { Badge } from "@/components/ui/Badge";
import { Play } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Section } from "@/components/ui/Section";
import { quotes } from "@/content/quotes";

export function Programs() {
  return (
    <Section verse={quotes.programs}>
        <SectionHeading eyebrow="Workout programs" title="Know exactly what to do today." intro="Videos organised by week and day. Resume where you stopped and mark each workout done." verse={quotes.programs} />
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {samplePrograms.map((p) => (
            <li key={p.name}>
              <Link href="/workout-programs" className="group block overflow-hidden rounded-3xl bg-panel text-white">
              <div className="relative grid aspect-video place-items-center" style={{ background: "radial-gradient(60% 60% at 70% 20%, rgb(219 70 66 / 0.5), transparent 70%), linear-gradient(160deg, #0d2d57, #071c37)" }}>
                <span className="grid size-14 place-items-center rounded-full bg-accent text-on-accent transition group-hover:scale-110"><Play width={22} height={22} /></span>
                <span className="absolute bottom-3 left-4 text-xs font-semibold uppercase tracking-widest text-white/60">Trailer</span>
              </div>
              <div className="p-6">
                <h3 className="font-display text-xl font-bold">{p.name}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone="accent">{p.level}</Badge>
                  <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{p.where}</span>
                  <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{p.weeks} weeks</span>
                </div>
                <p className="mt-4 text-sm text-white/65">{p.equipment}</p>
              </div>
              </Link>
            </li>
          ))}
        </ul>
    </Section>
  );
}
