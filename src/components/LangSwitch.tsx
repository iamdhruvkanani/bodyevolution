"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { rememberLang, showLang } from "@/components/LangMemory";
import { Check, Globe } from "@/components/ui/Icons";
import { useLang } from "@/i18n/client";
import { languages, localPath, splitLang } from "@/i18n/config";

/** The languages in a row, each in its own script, the current one on a brick or (look="line") underlined. On the site they are links to the same page; in the dashboard they switch in place. */
export function LangRow({ onPick, inPlace = false, look = "brick", className = "" }: { onPick?: () => void; inPlace?: boolean; look?: "brick" | "line"; className?: string }) {
  const lang = useLang();
  const { path } = splitLang(usePathname());
  return (
    <ul aria-label="Language" className={`flex gap-1.5 ${className}`}>
      {languages.map((l) => {
        const on = l.id === lang;
        const cls = look === "line"
          ? `relative flex h-11 items-center px-2.5 ${on ? "font-bold after:absolute after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:bg-[#ef7873]" : "font-semibold text-white/80"}`
          : `flex min-h-11 items-center rounded-[3px] px-3.5 font-semibold transition-colors ${on ? "bg-accent text-white" : "hover:bg-current/10"}`;
        return (
          <li key={l.id} lang={l.id}>
            {inPlace ? (
              <button type="button" translate="no" aria-pressed={l.id === lang} onClick={() => { void showLang(l.id); onPick?.(); }} className={cls}>{l.label}</button>
            ) : (
              <NextLink href={localPath(path, l.id)} translate="no" hrefLang={l.id} aria-current={l.id === lang ? "true" : undefined} onClick={() => { rememberLang(l.id); onPick?.(); }} className={cls}>{l.label}</NextLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Header button with a small list */
export function LangMenu() {
  const lang = useLang();
  const { path } = splitLang(usePathname());
  const box = useRef<HTMLDetailsElement>(null);
  const close = () => box.current?.removeAttribute("open");
  useEffect(() => {
    const away = (e: Event) => {
      if (box.current?.open && !box.current.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, []);
  return (
    <details
      ref={box}
      className="relative"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !box.current?.open) return;
        e.stopPropagation();
        close();
        box.current.querySelector<HTMLElement>("summary")?.focus();
      }}
    >
      <summary aria-label="Change language" className="icon-btn !flex !h-11 !w-auto cursor-pointer list-none items-center gap-1.5 !px-2.5 [&::-webkit-details-marker]:hidden">
        <Globe width={19} height={19} /><span aria-hidden="true" translate="no" className="text-sm font-bold">{languages.find((l) => l.id === lang)!.short}</span>
      </summary>
      <ul className="absolute right-0 top-full z-50 mt-2 w-44 rounded-xl border border-line bg-background p-1.5 shadow-card">
        {languages.map((l) => (
          <li key={l.id} lang={l.id}>
            <NextLink href={localPath(path, l.id)} translate="no" hrefLang={l.id} aria-current={l.id === lang ? "true" : undefined} onClick={() => { rememberLang(l.id); close(); }} className="flex min-h-11 items-center justify-between rounded-[3px] px-3.5 font-semibold transition-colors hover:bg-surface">
              {l.label}{l.id === lang && <Check width={16} height={16} strokeWidth={3} className="text-accent" />}
            </NextLink>
          </li>
        ))}
      </ul>
    </details>
  );
}
