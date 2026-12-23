import Link from "next/link";
import { ArrowRight } from "@/components/ui/Icons";
import { Photo } from "@/components/ui/Photo";
import { Section } from "@/components/ui/Section";
import { coach } from "@/content/coach";

/** Who you will talk to. Facts and photo: src/content/coach.ts */
export function CoachV2() {
  return (
    <Section id="coach" className="bg-surface py-16 md:py-24" containerClassName="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
      <Photo src={coach.photo} alt={`Photo of ${coach.name}`} label="Coach photo coming soon" ratio="4/5" className="mx-auto w-full max-w-sm !rounded-2xl lg:max-w-none" />
      <div>
        <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">Meet {coach.name}.</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{coach.intro}</p>
        {coach.message && <blockquote className="mt-6 max-w-xl text-xl font-semibold leading-relaxed">&ldquo;{coach.message}&rdquo;</blockquote>}
        <ul className="mt-8 max-w-xl divide-y divide-line border-y border-line">
          {coach.approach.map((a) => (
            <li key={a.title} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <h3 className="font-display text-base font-extrabold">{a.title}</h3>
              <p className="text-[0.95rem] leading-relaxed text-muted">{a.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-7">
          <Link href="/book-consultation" className="btn-brick !min-h-12">Talk to Yash <ArrowRight width={16} height={16} /></Link>
          <Link href="/about" className="text-link self-start sm:self-auto">About us <ArrowRight width={16} height={16} /></Link>
        </div>
      </div>
    </Section>
  );
}
