"use client";

import { LoginLabel } from "@/components/auth/LoginLabel";
import Link from "@/i18n/Link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { splitLang } from "@/i18n/config";
import { ArrowRight, Bag, User } from "@/components/ui/Icons";
import { moreNav, primaryNav, siteConfig } from "@/config/site";
import { useCart } from "@/lib/cart-store";

type MenuState = "closed" | "open" | "closing";


/**
 * THE FIRST HEADER, kept so it can be brought back: set `headerVersion: "v1"`
 * in src/config/features.ts. Please do not delete it.
 *
 * Header = a text-only strip (scrolls away), then a flat, sticky main bar.
 * Square corners and the coral bar echo the logo's bricks. Every colour comes
 * from theme tokens, so light and dark are styled separately in globals.css.
 */
export function HeaderV1() {
  const pathname = splitLang(usePathname()).path;
  const cartCount = useCart().items.length;
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<MenuState>("closed");
  const [menuTop, setMenuTop] = useState(0);
  const barRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function closeMenu() {
    if (menu !== "open") return;
    setMenu("closing");
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenu("closed"), 300);
  }

  function toggleMenu() {
    if (menu === "open") return closeMenu();
    // The panel starts right under the bar, wherever the strip has scrolled to.
    setMenuTop(barRef.current?.getBoundingClientRect().bottom ?? 0);
    clearTimeout(closeTimer.current);
    setMenu("open");
  }

  // Menu open: lock page scroll, close on Escape.
  useEffect(() => {
    if (menu !== "open") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu("closing");
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setMenu("closed"), 300);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const menuVisible = menu !== "closed";
  const menuIsOpen = menu === "open";

  return (
    <>
      {/* Strip: announcement + secondary links. Scrolls away with the page. */}
      <div className="bg-panel text-white">
        <div className="container-page flex h-9 !max-w-[80rem] items-center justify-center gap-6 xl:justify-between">
          <p className="flex items-center gap-2.5 whitespace-nowrap text-[0.6875rem] font-bold uppercase tracking-[0.1em]">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-[1px] bg-accent" />
            <span className="sm:hidden">{siteConfig.announcementShort}</span>
            <span className="hidden sm:inline">{siteConfig.announcement}</span>
          </p>
          <ul className="hidden items-center gap-6 xl:flex">
            {moreNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="strip-link pb-0.5 whitespace-nowrap">
                  {item.label}
                </Link>
              </li>
            ))}
            <li aria-hidden="true" className="h-3.5 w-px bg-white/25" />
            <li>
              <Link href="/login" className="strip-link flex items-center gap-1.5 pb-0.5 whitespace-nowrap !text-white">
                <User width={14} height={14} /> <LoginLabel>Log in</LoginLabel>
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Main bar */}
      <header
        ref={barRef}
        className={`sticky top-0 z-40 border-b border-line bg-background transition-shadow duration-300 ${
          scrolled || menuVisible ? "shadow-[0_12px_24px_-18px_rgb(7_28_55/0.5)]" : ""
        }`}
      >
        <div className="container-page flex h-16 !max-w-[80rem] items-center xl:h-20">
          <Link href="/" aria-label="Body Evolution home" onClick={closeMenu} className="shrink-0">
            <Logo className="h-6 w-auto min-[360px]:h-7 xl:h-8" id="hl-header" />
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Main" className="ml-14 hidden h-full xl:block">
            <ul className="flex h-full items-center gap-10">
              {primaryNav.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} data-active={active} className="nav-item relative flex h-full items-center">
                    <Link href={item.href} aria-current={active ? "page" : undefined} className="nav-link">
                      <span data-text={item.label}>{item.label}</span>
                    </Link>
                    <i aria-hidden="true" className="nav-bar" />
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right cluster */}
          <div className="ml-auto flex items-center gap-1">
            <Link href="/cart" aria-label={cartCount ? `Cart, ${cartCount} items` : "Cart"} className="icon-btn">
              <Bag width={20} height={20} />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-[2px] bg-accent text-[10px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            <ThemeToggle />

            <Link href="/book-consultation" className="btn-brick ml-3 hidden md:inline-flex">
              Book consultation <ArrowRight width={16} height={16} />
            </Link>

            <button
              type="button"
              aria-expanded={menuIsOpen}
              aria-controls="mobile-menu"
              onClick={toggleMenu}
              className="ml-1 flex h-10 items-center gap-3 rounded-[3px] border border-line-strong px-3 font-display text-[0.72rem] font-extrabold uppercase tracking-[0.1em] transition-colors hover:border-accent xl:hidden"
            >
              <span className="hidden w-9 text-left sm:block">{menuIsOpen ? "Close" : "Menu"}</span>
              <span aria-hidden="true" className="relative block h-3 w-5">
                <i className={`absolute right-0 block h-0.5 rounded-full bg-current transition-all duration-300 ${menuIsOpen ? "top-[5px] w-5 rotate-45" : "top-0 w-5"}`} />
                <i className={`absolute right-0 block h-0.5 rounded-full bg-current transition-all duration-300 ${menuIsOpen ? "top-[5px] w-5 -rotate-45" : "top-2.5 w-3"}`} />
              </span>
              <span className="sr-only">{menuIsOpen ? "Close menu" : "Open menu"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu. Uses theme tokens: light panel in light mode, dark in dark mode. */}
      {menuVisible && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          data-state={menu}
          style={{ top: menuTop }}
          className="menu-panel fixed inset-x-0 bottom-0 z-30 overflow-y-auto xl:hidden"
        >
          <div className="container-page flex min-h-full flex-col pb-8 pt-2">
            <ul>
              {primaryNav.map((item, i) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href} className="border-b border-line">
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className="group flex items-end justify-between py-5"
                    >
                      <span className="menu-line">
                        <span
                          style={{ ["--i" as string]: i }}
                          className={`font-display text-[2rem] font-extrabold uppercase leading-none tracking-tight transition-colors group-hover:text-accent-text sm:text-5xl ${active ? "text-accent-text" : ""}`}
                        >
                          {item.label}
                        </span>
                      </span>
                      <span style={{ ["--i" as string]: i }} className="menu-fade pb-1 font-display text-xs font-bold text-accent-text">
                        0{i + 1}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <p className="menu-fade eyebrow mt-8" style={{ ["--i" as string]: 4 }}>Explore</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-6">
              {moreNav.map((item, i) => (
                <li key={item.href} className="menu-fade" style={{ ["--i" as string]: 5 + i }}>
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    className="block border-b border-line py-3.5 text-[0.95rem] font-semibold text-muted transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="menu-fade mt-auto grid gap-3 pt-10" style={{ ["--i" as string]: 8 }}>
              <Link href="/book-consultation" onClick={closeMenu} className="btn-brick !min-h-12">
                Book consultation <ArrowRight width={16} height={16} />
              </Link>
              <Link href="/login" onClick={closeMenu} className="btn-brick btn-brick--outline !min-h-12">
                <User width={17} height={17} /> Log in
              </Link>
            </div>
          </div>
        </nav>
      )}
    </>
  );
}
