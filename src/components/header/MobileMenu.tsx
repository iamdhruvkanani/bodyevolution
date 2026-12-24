"use client";

import { LoginLabel } from "@/components/auth/LoginLabel";
import Link from "@/i18n/Link";
import { useRef, type CSSProperties } from "react";
import { LangRow } from "@/components/LangSwitch";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ArrowRight, Close, Whatsapp, User } from "@/components/ui/Icons";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { headerNav, siteConfig } from "@/config/site";

const i = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

/** Phones and tablets: a full-screen navy menu. A native dialog, so focus and the Escape key are handled by the browser. */
export function MobileMenu() {
  const box = useRef<HTMLDialogElement>(null);
  const close = () => box.current?.close();
  const { whatsapp } = siteConfig;
  const n = headerNav.length;
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => box.current?.showModal()} className="icon-btn !size-11 xl:!hidden">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          {/* The logo's bricks, as a menu icon */}
          <rect x="2" y="5" width="12" height="3.4" rx="0.8" className="fill-accent" /><rect x="15.6" y="5" width="6.4" height="3.4" rx="0.8" className="fill-accent" />
          <rect x="2" y="10.3" width="6.4" height="3.4" rx="0.8" /><rect x="10" y="10.3" width="12" height="3.4" rx="0.8" />
          <rect x="2" y="15.6" width="12" height="3.4" rx="0.8" className="fill-accent" /><rect x="15.6" y="15.6" width="6.4" height="3.4" rx="0.8" className="fill-accent" />
        </svg>
        <span className="sr-only">Open menu</span>
      </button>

      <dialog ref={box} aria-label="Menu" className="hd-menu fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overflow-x-clip bg-[#071c37] text-white">
        <div className="relative flex min-h-full flex-col">
          <VerseGhost at="menu" tone="onDark" size="4.5rem" className="bottom-44 left-4 [@media(max-height:700px)]:hidden" drift={0} />
          <div className="container-page flex h-16 shrink-0 items-center justify-between">
            <Link href="/" onClick={close} aria-label="Body Evolution home"><Logo className="h-7 w-auto" id="hl-menu" animate={false} onDark /></Link>
            <button type="button" onClick={close} className="grid size-11 place-items-center rounded-[3px] bg-white/10"><Close width={22} height={22} /><span className="sr-only">Close menu</span></button>
          </div>

          <nav aria-label="Mobile" className="container-page relative pt-4">
            <ul>
              {headerNav.map((item, k) => (
                <li key={item.href} className="hd-item border-b border-white/12" style={i(k)}>
                  <Link href={item.href} onClick={close} className="flex min-h-16 items-center justify-between font-display text-[1.75rem] font-extrabold tracking-tight">
                    {item.label} <ArrowRight width={22} height={22} className="text-[#ef7873]" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hd-item mt-4 flex items-center justify-between" style={i(n)}>
              <Link href="/blog" onClick={close} className="flex min-h-12 items-center font-semibold text-white/80">Blog</Link>
              <Link href="/contact" onClick={close} className="flex min-h-12 items-center font-semibold text-white/80">Contact</Link>
              <Link href="/login" onClick={close} className="flex min-h-12 items-center gap-2 font-semibold text-white/80"><User width={18} height={18} /> <LoginLabel>Log in</LoginLabel></Link>
              <span className="[&_.theme-toggle]:!text-white"><ThemeToggle /></span>
            </div>
            <LangRow onPick={close} className="hd-item mt-3 -ml-3.5" />
          </nav>

          <div className="container-page hd-item relative mt-auto grid gap-2.5 pb-8 pt-10" style={i(n + 1)}>
            <Link href="/book-consultation" onClick={close} className="btn-brick !min-h-14">Book a consultation <ArrowRight width={16} height={16} /></Link>
            {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-brick btn-brick--ghost-light !min-h-13"><Whatsapp width={16} height={16} /> WhatsApp us</a>}
          </div>
        </div>
      </dialog>
    </>
  );
}
