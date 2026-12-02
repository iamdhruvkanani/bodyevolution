import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { ArrowRight, Check, Star } from "@/components/ui/Icons";
import { VerseBackdrop } from "@/components/ui/VerseBackdrop";
import { VerseCaption } from "@/components/ui/VerseCaption";
import { quotes } from "@/content/quotes";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(46rem 34rem at 90% 0%, rgb(219 70 66 / 0.14), transparent 65%), radial-gradient(40rem 30rem at 0% 90%, rgb(219 70 66 / 0.06), transparent 65%)" }}
      />
      <VerseBackdrop verse={quotes.hero.sa} focus="right" />
      <div className="container-page relative grid items-center gap-12 py-14 md:grid-cols-[1.1fr_0.9fr] md:py-24">
        <div>
          <p className="eyebrow">Lifestyle changes that last</p>
          <h1 className="mt-4 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight md:text-7xl">
            Evolve your body. <span className="text-accent">Own your routine.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            Expert-led diet plans, follow-along workout videos and one-to-one coaching, built for real
            life in India and ready the moment you pay.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/#plans" className="btn btn-primary">
              Explore plans <ArrowRight width={18} height={18} />
            </Link>
            <Link href="/#how-it-works" className="btn btn-ghost">How it works</Link>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-muted">
            <li className="flex items-center gap-2"><Check className="text-accent" width={18} height={18} />Instant access</li>
            <li className="flex items-center gap-2"><Check className="text-accent" width={18} height={18} />UPI &amp; cards</li>
            <li className="flex items-center gap-2"><Check className="text-accent" width={18} height={18} />Works on slow mobile data</li>
          </ul>

          <VerseCaption verse={quotes.hero} />
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <Photo alt="Trainer demonstrating a workout" label="Hero photo: trainer mid-workout, bright gym" ratio="4/5" priority />
          {/* Floating proof cards: sample values */}
          <div className="absolute -left-3 bottom-8 rounded-2xl border border-line bg-background p-4 shadow-card md:-left-8">
            <p className="text-xs font-semibold text-muted">Week 8 check-in</p>
            <p className="font-display text-2xl font-extrabold text-accent">-6.4 kg</p>
          </div>
          <div className="absolute right-2 top-8 flex items-center gap-2 rounded-2xl border border-line bg-background px-4 py-3 shadow-card md:-right-6">
            <Star className="text-accent" width={18} height={18} />
            <span className="text-sm font-bold">4.9 rating</span>
          </div>
        </div>
      </div>
    </section>
  );
}
