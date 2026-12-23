"use client";

import { useSearchParams } from "next/navigation";
import { ToolCalculators } from "@/components/home/tools/ToolCalculators";
import { allTools } from "@/content/tools";

/** All four calculators, opening on the one named in the address (?tool=bmi) or on macros. */
export function FreeTools() {
  const asked = useSearchParams().get("tool");
  const initial = allTools.find((t) => t.id === asked)?.id ?? "macros";
  return <ToolCalculators key={initial} tools={allTools} initial={initial} next="consult" />;
}
