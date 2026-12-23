"use client";

import { Mail, Whatsapp } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import { useT } from "@/i18n/client";
import { emailLink, ourWhatsapp, whatsappLink } from "@/lib/share";
import { track } from "@/lib/track";

/** "Keep these numbers": opens WhatsApp or email with the result written out. They choose who gets it and press send themselves. */
export function SaveResult({ tool, title, lines }: { tool: string; title: string; lines: string[] }) {
  const t = useT();
  const text = [t(title), ...lines.map((l) => t(l))].join("\n");
  const mine = `${text}\n\n${t("From the free calculators at Body Evolution")}${typeof window === "undefined" ? "" : `\n${window.location.origin}`}`;
  const coach = ourWhatsapp(`${t("Hello, these are my numbers. Can you help me with a plan?")}\n\n${text}`);
  const cls = "flex min-h-11 items-center justify-center gap-2 rounded-[3px] border border-white/30 px-3 text-sm font-bold transition-colors hover:border-white hover:bg-white/10";
  return (
    <div className="mt-6 border-t border-white/12 pt-5">
      <p className="font-display text-lg font-extrabold">Keep these numbers</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <a href={whatsappLink(mine)} target="_blank" rel="noopener noreferrer" onClick={() => track("tool_saved", { tool, via: "whatsapp" })} className={cls}><Whatsapp width={18} height={18} />WhatsApp</a>
        <a href={emailLink(`${t(title)}, ${siteConfig.name}`, mine)} onClick={() => track("tool_saved", { tool, via: "email" })} className={cls}><Mail width={18} height={18} />Email</a>
        {coach && <a href={coach} target="_blank" rel="noopener noreferrer" onClick={() => track("tool_saved", { tool, via: "coach" })} className={`${cls} col-span-2`}><Whatsapp width={18} height={18} />Send them to your coach</a>}
      </div>
      <p className="mt-2.5 text-xs text-white/60">Opens your own app. Nothing goes out until you press send.</p>
    </div>
  );
}
