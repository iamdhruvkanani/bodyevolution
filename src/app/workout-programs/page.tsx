import type { Metadata } from "next";
import Link from "next/link";
import { ProgramsBrowser } from "@/components/programs-page/ProgramsBrowser";
import { ArrowRight, Lock } from "@/components/ui/Icons";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { VerseWhisper } from "@/components/ui/VerseWhisper";
import { levels, programTrust, programs } from "@/content/programs";
import { whispers } from "@/content/quotes";

export const metadata: Metadata = {
  title: "Workout programs",
  description: "Follow-along workout video programs for home and gym, from beginner to advanced. Week by week, day by day. Instant access after payment.",
  alternates: { canonical: "/workout-programs" },
};

/** The Workout Programs catalogue. Programs: src/content/programs.ts. Filters: ProgramsBrowser. */
export default function WorkoutProgramsPage() {
  const weeks = programs.map((p) => p.weeks);
  const facts = [
    { v: String(programs.length), l: "Programs" },
    { v: String(levels.length), l: "Levels" },
    { v: `${Math.min(...weeks)}–${Math.max(...weeks)}`, l: "Weeks long" },
  ];
  return (
    <>
      <section className="bg-surface">
        <div className="container-page grid gap-10 py-12 md:py-16 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Workout programs" }]} />
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="eyebrow">Workout programs</p>
              <i aria-hidden="true" className="hidden h-3 w-px bg-line-strong sm:block" />
              <VerseWhisper verse={whispers.programs} />
            </div>
            <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              Know exactly what to do <span className="text-accent">today.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">
              Follow-along videos arranged by week and day, at home or in the gym. Press play, finish the session, mark it done, and pick up tomorrow right where you stopped.
            </p>
          </div>
          <div>
            <dl className="grid grid-cols-3 divide-x divide-line border-y border-line py-5 text-center">
              {facts.map((f) => (
                <div key={f.l} className="px-2">
                  <dd className="font-display text-2xl font-extrabold leading-none text-accent md:text-3xl">{f.v}</dd>
                  <dt className="mt-2 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">{f.l}</dt>
                </div>
              ))}
            </dl>
            <Link href="/book-consultation" className="text-link mt-4">Not sure which? Talk to a coach <ArrowRight width={16} height={16} /></Link>
          </div>
        </div>
      </section>

      <ProgramsBrowser />

      <section className="bg-surface py-14 md:py-20">
        <div className="container-page flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">Want every program? Join as a member.</h2>
            <p className="mt-2 flex max-w-xl items-start gap-2 text-sm text-muted">
              <Lock width={15} height={15} className="mt-0.5 shrink-0 text-accent" />
              {programTrust}
            </p>
          </div>
          <Link href="/membership" className="btn-brick !min-h-12 self-start md:self-auto">See membership <ArrowRight width={16} height={16} /></Link>
        </div>
      </section>
    </>
  );
}
