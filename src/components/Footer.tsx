import Link from "@/i18n/Link";
import { BackToTop } from "@/components/BackToTop";
import { LangRow } from "@/components/LangSwitch";
import { Logo } from "@/components/Logo";
import { ArrowRight, Instagram, Mail, Whatsapp, YouTube } from "@/components/ui/Icons";
import { footerGroups, legalRoutes, siteConfig, siteDescription } from "@/config/site";

const linkCls = "inline-flex min-h-9 items-center text-sm text-white/70 transition-colors hover:text-white";

/**
 * Footer: brand + contact, three link groups, a legal row, payment and medical
 * notes. Dark navy in both themes. Contact items and social icons appear only
 * once they are set in src/config/site.ts. Links: footerGroups and legalRoutes there.
 */
export function Footer() {
  const { contactEmail, whatsapp, social, name, copyrightYear } = siteConfig;
  const socials = [
    { label: "Instagram", href: social.instagram, Icon: Instagram },
    { label: "YouTube", href: social.youtube, Icon: YouTube },
  ].filter((s) => s.href);

  return (
    <footer className="bg-panel text-white">
      {/* Brick accent line */}
      <div aria-hidden="true" className="container-page flex gap-1.5 pt-0">
        <i className="h-1 w-12 rounded-b-[2px] bg-accent" />
        <i className="h-1 w-6 rounded-b-[2px] bg-accent" />
      </div>

      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1.3fr_2fr] lg:gap-16 lg:py-16">
        {/* Brand + contact */}
        <div>
          <Link href="/" aria-label={`${name} home`} className="inline-block">
            <Logo className="h-8 w-auto" id="hl-footer" animate={false} onDark />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">{siteDescription()}</p>

          <ul className="mt-6 space-y-1">
            {whatsapp && (
              <li>
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  <Whatsapp width={16} height={16} className="mr-2.5 text-[#ef7873]" /> Chat on WhatsApp
                </a>
              </li>
            )}
            {contactEmail && (
              <li>
                <a href={`mailto:${contactEmail}`} className={linkCls}>
                  <Mail width={16} height={16} className="mr-2.5 text-[#ef7873]" /> {contactEmail}
                </a>
              </li>
            )}
            <li>
              <Link href="/book-consultation" className="group inline-flex min-h-9 items-center gap-2 text-sm font-bold text-white">
                Not sure where to start? Book a consultation
                <ArrowRight width={15} height={15} className="text-[#ef7873] transition-transform group-hover:translate-x-1" />
              </Link>
            </li>
          </ul>

          {socials.length > 0 && (
            <ul className="mt-5 flex gap-2.5">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-11 place-items-center rounded-[3px] border border-white/20 transition-colors hover:border-accent hover:bg-accent">
                    <Icon width={19} height={19} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Link groups */}
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {footerGroups.map((g) => (
            <div key={g.title}>
              <h2 className="text-[0.6875rem] font-extrabold uppercase tracking-[0.18em] text-[#ef7873]">{g.title}</h2>
              <ul className="mt-3">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkCls}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Notes + legal */}
      <div className="border-t border-white/12">
        <div className="container-page grid gap-6 py-8 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-12">
          <div className="space-y-2 text-xs leading-relaxed text-white/60">
            <p>{siteConfig.paymentNote}</p>
            <p>{siteConfig.medicalNote}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end"><LangRow className="-ml-3.5 text-sm lg:ml-0" /><BackToTop /></div>
        </div>
      </div>

      <div className="border-t border-white/12">
        <div className="container-page flex flex-col gap-3 py-5 text-xs text-white/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {copyrightYear} {name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {legalRoutes.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-8 items-center transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
