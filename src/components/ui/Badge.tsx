import type { ReactNode } from "react";

const tones = {
  neutral: "bg-foreground/[0.07] text-foreground",
  accent: "bg-accent text-on-accent",
  soft: "bg-accent/12 text-accent-text",
  dark: "bg-[#071c37] text-white",
} as const;

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: keyof typeof tones }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}
