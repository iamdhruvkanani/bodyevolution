import Link from "@/i18n/Link";
import { ArrowRight, Mail, Phone } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";

/**
 * "Still have a question?" Shows only the contact options that are set in
 * src/config/site.ts (WhatsApp, email); the consultation link is always there.
 */
export function AskCard() {
  const { whatsapp, contactEmail } = siteConfig;
  return (
    <div className="mt-8 rounded-2xl bg-panel p-6 text-white md:p-7">
      <p className="eyebrow !text-[#ef7873]">Still unsure?</p>
      <h3 className="mt-2 font-display text-xl font-extrabold leading-tight tracking-tight">Ask a real person.</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/70">Not sure which plan fits? A short consultation sorts it out in one conversation.</p>

      <div className="mt-5 flex flex-col gap-2.5">
        {whatsapp && (
          <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-brick !min-h-12">
            <Phone width={16} height={16} /> Chat on WhatsApp
          </a>
        )}
        <Link href="/book-consultation" className={whatsapp ? "btn-brick btn-brick--outline !min-h-12 !text-white" : "btn-brick !min-h-12"}>
          Book a consultation <ArrowRight width={16} height={16} />
        </Link>
        {contactEmail && (
          <a href={`mailto:${contactEmail}`} className="flex min-h-11 items-center gap-2 text-sm text-white/70 transition-colors hover:text-white">
            <Mail width={16} height={16} /> {contactEmail}
          </a>
        )}
      </div>
    </div>
  );
}
