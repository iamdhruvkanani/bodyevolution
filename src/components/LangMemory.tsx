"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { LangProvider, useLang } from "@/i18n/client";
import { isOtherLang, type Dict, type Lang } from "@/i18n/config";

const KEY = "be-lang";
const listeners = new Set<() => void>();
let shown: { lang: Lang; dict: Dict | null } = { lang: "en", dict: null };
const english = shown;

/** Remember the language someone reads in. The dashboard and sign-in page then use it too. */
export function rememberLang(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* private mode */
  }
}

/** On public pages: keeps the note above up to date, and tells the browser which language the page is in */
export function LangMemory() {
  const lang = useLang();
  useEffect(() => {
    rememberLang(lang);
    document.documentElement.lang = lang === "en" ? "en-IN" : lang;
    return () => {
      document.documentElement.lang = "en-IN";
    };
  }, [lang]);
  return null;
}

/** Loads a language's words, then switches the dashboard to it */
export async function showLang(lang: Lang) {
  rememberLang(lang);
  if (lang === shown.lang) return;
  const dict = lang === "en" ? null : await (await import("@/i18n/dict")).appDict(lang);
  shown = lang === "en" ? english : { lang, dict };
  document.documentElement.lang = lang === "en" ? "en-IN" : lang;
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

/** For pages with one address (the dashboard, sign-in): shows them in the remembered language. */
export function SavedLang({ children }: { children: ReactNode }) {
  const { lang, dict } = useSyncExternalStore(subscribe, () => shown, () => english);
  useEffect(() => {
    let saved = "en";
    try {
      saved = localStorage.getItem(KEY) ?? "en";
    } catch {
      /* private mode */
    }
    void showLang(isOtherLang(saved) ? saved : "en");
  }, []);
  return <LangProvider lang={lang} dict={dict}><div lang={lang}>{children}</div></LangProvider>;
}
