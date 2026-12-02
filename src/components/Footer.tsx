import Link from "next/link";
import { Logo } from "@/components/Logo";
import { navItems, siteConfig } from "@/config/site";

export function Footer() {
  const { contactEmail, social } = siteConfig;
  const hasContact = contactEmail || social.instagram || social.youtube;

  return (
    <footer className="border-t border-line bg-surface">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label="Body Evolution home" className="alogo-link inline-block"><Logo className="h-7 w-auto" id="hl-footer" /></Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{siteConfig.description}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="eyebrow">Explore</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-muted hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {hasContact && (
          <div>
            <h2 className="eyebrow">Get in touch</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              {contactEmail && (
                <li>
                  <a href={`mailto:${contactEmail}`} className="hover:text-foreground">
                    {contactEmail}
                  </a>
                </li>
              )}
              {social.instagram && (
                <li>
                  <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                    Instagram
                  </a>
                </li>
              )}
              {social.youtube && (
                <li>
                  <a href={social.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                    YouTube
                  </a>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <div className="border-t border-line">
        <p className="container-page py-5 text-xs text-muted">
          © {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
