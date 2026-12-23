import Link from "@/i18n/Link";
import { CtaArt } from "@/components/home/cta/CtaArt";
import { ArrowRight, Check, Phone } from "@/components/ui/Icons";
import { Bricks } from "@/components/ui/Bricks";
import { VerseStatement } from "@/components/ui/VerseStatement";
import { siteConfig } from "@/config/site";
import { finalCta } from "@/content/final-cta";
import { statements } from "@/content/quotes";

/**
 * The closing block: the verse, a clear headline, two routes (buy a plan, or
 * talk to a coach), reassurance, and the brand mark as artwork.
 * Words: src/content/final-cta.ts
 */
export function FinalCta() {
  const { whatsapp } = siteConfig;
  return (
    <section className="pb-16 md:pb-24">
      <div className="container-page">
        <div className="relative rounded-3xl bg-[#c53a37] px-6 py-14 text-center text-white md:px-12 md:py-20">
          {/* Two small, complete brand marks as bookends. Wide screens only, where the corners are empty, so they never sit behind words. */}
          <CtaArt className="absolute bottom-10 left-12 hidden size-44 xl:block" />
          <CtaArt className="absolute bottom-10 right-12 hidden size-44 xl:block" />

          <div className="relative">
            <div className="mb-8 flex justify-center">
              <Bricks className="[&_i]:!bg-white/90" />
            </div>
            <VerseStatement verse={statements.close} tone="accent" variant="inline" />
            <div aria-hidden="true" className="mx-auto my-10 h-px w-24 bg-white/40" />

            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">{finalCta.heading}</h2>
            <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-white">{finalCta.subline}</p>

            <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
              <Link href={finalCta.primary.href} className="btn-brick btn-brick--light !min-h-14 sm:!px-8">
                {finalCta.primary.label} <ArrowRight width={16} height={16} />
              </Link>
              <Link href={finalCta.secondary.href} className="btn-brick btn-brick--ghost-light !min-h-14 sm:!px-8">
                {finalCta.secondary.label}
              </Link>
              {whatsapp && (
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-brick btn-brick--ghost-light !min-h-14 sm:!px-6">
                  <Phone width={16} height={16} /> WhatsApp
                </a>
              )}
            </div>

            <ul className="mt-8 flex flex-col items-center gap-2.5 text-sm font-semibold sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-7">
              {finalCta.assurances.map((a) => (
                <li key={a} className="flex items-center gap-2">
                  <Check width={16} height={16} className="shrink-0" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
