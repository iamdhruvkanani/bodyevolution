/** @jsxImportSource react */
"use client";

import { createContext, createElement, useCallback, useContext, useMemo, type ElementType, type ReactNode } from "react";
import type { Dict, Lang } from "@/i18n/config";
import { fill, translate } from "@/i18n/translate";

const Ctx = createContext<{ lang: Lang; dict: Dict | null }>({ lang: "en", dict: null });

export function LangProvider({ lang, dict, children }: { lang: Lang; dict: Dict | null; children: ReactNode }) {
  const value = useMemo(() => ({ lang, dict }), [lang, dict]);
  return <Ctx value={value}>{children}</Ctx>;
}

export const useLang = () => useContext(Ctx).lang;

/** For text that is built in code: t("Good morning, {name}.", { name }). Plain text in JSX needs nothing. */
export function useT() {
  const { dict } = useContext(Ctx);
  return useCallback((text: string, values?: Record<string, string | number>) => (values ? fill(translate(text, dict), values) : translate(text, dict)), [dict]);
}

/** One run of text. Added by the JSX runtime (src/i18n/jsx-runtime.ts); you never write it yourself. */
export function T({ s }: { s: string }) {
  return translate(s, useContext(Ctx).dict);
}

/** An element whose attributes (or option text) need translating too. Added by the JSX runtime. */
export function TEl({ $as, $attrs, ...props }: { $as: string; $attrs: string[] } & Record<string, unknown>) {
  const { dict } = useContext(Ctx);
  const out: Record<string, unknown> = { ...props };
  for (const a of $attrs) out[a] = translate(out[a] as string, dict);
  return createElement($as as ElementType, out);
}
