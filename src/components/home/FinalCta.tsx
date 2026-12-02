import { Bricks } from "@/components/ui/Bricks";
import { VerseBackdrop } from "@/components/ui/VerseBackdrop";
import { VerseCaption } from "@/components/ui/VerseCaption";
import { quotes } from "@/content/quotes";

export function FinalCta() {
  return (
    <section className="pb-16 md:pb-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-accent px-6 py-14 text-center text-white md:px-12 md:py-20">
          <VerseBackdrop verse={quotes.cta.sa} focus="center" tone="onAccent" />
          <div className="relative">
            <Bricks className="mb-6 items-center [&_i]:!bg-white/90" />
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">Ready to start your evolution?</h2>
            <p className="mx-auto mt-4 max-w-md text-base text-white/85">Pick a plan today and start tomorrow&apos;s workout with a clear path.</p>
            <VerseCaption verse={quotes.cta} tone="onAccent" align="center" />
            <a href="#plans" className="btn mt-8 bg-white !text-[#071c37] hover:bg-white/90">Explore plans</a>
          </div>
        </div>
      </div>
    </section>
  );
}
