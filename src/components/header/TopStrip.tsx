"use client";

import { LangRow } from "@/components/LangSwitch";
import { ThemeToggle } from "@/components/ThemeToggle";

/** Phones only: languages and theme in one tap. It scrolls away with the page. Wider screens have both in the header itself. */
export const TopStrip = () => (
  <div className="border-b border-white/10 bg-[#071c37] text-white sm:hidden">
    <div className="container-page flex h-11 items-center justify-between">
      <LangRow look="line" className="-ml-2.5 !gap-0.5 text-sm" />
      <span className="-mr-2.5 [&_.theme-toggle]:!size-11 [&_.theme-toggle]:!text-white"><ThemeToggle /></span>
    </div>
  </div>
);
