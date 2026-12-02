"use client";

import { useState } from "react";
import { ProgramCard } from "@/components/home/programs/ProgramCard";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { TabRow, type Tab } from "@/components/ui/TabRow";
import { levels, programs, type Level, type Where } from "@/content/programs";
import { Dumbbell, House } from "@/components/ui/Icons";

type LevelFilter = Level | "all";
type WhereFilter = Where | "any";

const whereOptions: { id: WhereFilter; label: string }[] = [
  { id: "any", label: "Anywhere" },
  { id: "home", label: "Home" },
  { id: "gym", label: "Gym" },
];

/** Level tabs + a home/gym switch, then the program cards (swipe row on phones). */
export function ProgramBrowser() {
  const [level, setLevel] = useState<LevelFilter>("all");
  const [where, setWhere] = useState<WhereFilter>("any");

  const byWhere = (p: (typeof programs)[number]) => where === "any" || p.where === where;
  const shown = programs.filter((p) => byWhere(p) && (level === "all" || p.level === level));

  // Tab counts follow the home/gym choice
  const tabs: Tab<LevelFilter>[] = [
    { id: "all", label: "All levels", count: programs.filter(byWhere).length },
    ...levels.map((l) => ({ id: l.id as LevelFilter, label: l.label, count: programs.filter((p) => byWhere(p) && p.level === l.id).length })),
  ];

  return (
    <div className="mt-10">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="min-w-0 md:flex-1">
          <TabRow tabs={tabs} value={level} onChange={setLevel} label="Filter programs by level" idPrefix="level" panelId="program-panel" />
        </div>

        <div role="radiogroup" aria-label="Where do you train?" className="flex shrink-0 items-center gap-2">
          <span className="mr-1 hidden text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted lg:inline">Train at</span>
          {whereOptions.map((o) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={where === o.id}
              onClick={() => setWhere(o.id)}
              className="chip !min-h-10 !px-3 text-[0.8125rem] aria-checked:!border-accent aria-checked:!bg-accent aria-checked:!text-white"
            >
              {o.id === "home" && <House width={15} height={15} />}
              {o.id === "gym" && <Dumbbell width={15} height={15} />}
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div id="program-panel" role="tabpanel" aria-labelledby={`level-tab-${level}`} className="mt-8">
        <p className="sr-only" aria-live="polite">
          Showing {shown.length} {shown.length === 1 ? "program" : "programs"}
        </p>
        {shown.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-strong p-10 text-center">
            <p className="font-display text-lg font-bold">No program for that mix yet.</p>
            <button
              type="button"
              onClick={() => {
                setLevel("all");
                setWhere("any");
              }}
              className="btn-brick mt-5"
            >
              Show all programs
            </button>
          </div>
        ) : (
          <SwipeRow key={`${level}-${where}`} label="Workout programs" itemLabel="program">
            {shown.map((p, i) => (
              <ProgramCard key={p.id} program={p} index={i} />
            ))}
          </SwipeRow>
        )}
      </div>
    </div>
  );
}
