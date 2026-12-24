import type { CSSProperties } from "react";

/** Shared looks. Kept apart from kit.tsx so that server pages can use them too: import from here in src/app. */
export const order = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;
export const inputCls = "min-h-12 w-full rounded-[3px] border border-line-strong bg-background px-3.5 text-base outline-none transition-colors placeholder:text-muted/70 hover:border-foreground/40 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent aria-invalid:border-accent disabled:opacity-60";
export const smallBtn = "inline-flex min-h-10 items-center justify-center gap-2 rounded-[3px] border border-line-strong bg-background px-3.5 text-sm font-bold transition-colors hover:border-accent hover:text-accent-text disabled:pointer-events-none disabled:opacity-50";
