import Link from "@/i18n/Link";
import { CtaArt } from "@/components/home/cta/CtaArt";
import { RiseText } from "@/components/motion/RiseText";
import { ArrowRight, Phone } from "@/components/ui/Icons";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { siteConfig } from "@/config/site";
import { consultation } from "@/content/booking";
import { home } from "@/content/home";
import type { VersePlace } from "@/content/verses";

/** The closing block, used at the end of the Home page and the inner pages. WhatsApp shows once a number is set. */
export function ConsultCta({ title = home.cta.title, intro = home.cta.intro, verse }: { title?: string; intro?: string; verse: VersePlace }) {
  const { whatsapp } = siteConfig;
  return (
    <section data-consult-cta className="py-16 md:py-24">
      <div className="container-page">
        <div className="relative overflow-clip rounded-2xl bg-[#c53a37] px-6 pb-28 pt-14 text-white md:px-14 md:pb-36 md:pt-20">
          <VerseGhost at={verse} tone="onAccent" className="-bottom-2 left-6 md:left-12" size="clamp(3.25rem, 6.2vw, 5.75rem)" />
          <CtaArt className="absolute -right-6 -top-10 hidden size-72 opacity-60 lg:block" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <div className="max-w-2xl">
              <h2 data-reveal="words" className="text-balance font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text={title} /></h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed md:text-lg">{intro}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-3">
              <Link href="/book-consultation" className="btn-brick btn-brick--light !min-h-14 sm:!px-8">Book a consultation <ArrowRight width={16} height={16} /></Link>
              {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-brick btn-brick--ghost-light !min-h-14"><Phone width={16} height={16} /> WhatsApp us</a>}
              <p className="text-sm font-semibold lg:text-center">₹{consultation.deposit} deposit, on {consultation.where}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
