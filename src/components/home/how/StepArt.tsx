import type { CSSProperties } from "react";
import { Check, Lock, Play } from "@/components/ui/Icons";
import type { StepArtKey } from "@/content/how-it-works";

const d = (s: number): CSSProperties => ({ ["--d" as string]: `${s}s` }) as CSSProperties;
const win = "rounded-xl bg-background p-3 text-foreground shadow-[0_10px_24px_-14px_rgb(0_0_0/0.6)]";

/** Small drawn mock-ups of the real screens. Decorative, so hidden from screen readers. */
function Choose() {
  return (
    <div className="space-y-2.5">
      <div className="flex gap-1.5 text-[0.625rem] font-extrabold">
        <span className="rounded-[3px] bg-accent px-2 py-1.5 text-white">Lose fat</span>
        <span className="rounded-[3px] bg-white/15 px-2 py-1.5 text-white/80">Build muscle</span>
        <span className="rounded-[3px] bg-white/15 px-2 py-1.5 text-white/80">PCOS</span>
      </div>
      <div className={`${win} flex items-center gap-3`}>
        <span className="grid size-10 shrink-0 place-items-center rounded-[3px] bg-panel font-display text-base font-extrabold text-white">12</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-bold">12-Week Fat Loss</span>
          <span className="block text-[0.625rem] text-muted">Best seller</span>
        </span>
        <span className="font-display text-sm font-extrabold">₹1,999</span>
      </div>
      <div className={`${win} flex items-center gap-3 opacity-60`}>
        <span className="grid size-10 shrink-0 place-items-center rounded-[3px] bg-panel font-display text-base font-extrabold text-white">4</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-bold">4-Week Kickstart</span>
          <span className="block text-[0.625rem] text-muted">A short reset</span>
        </span>
        <span className="font-display text-sm font-extrabold">₹799</span>
      </div>
    </div>
  );
}

function Pay() {
  return (
    <div className={win}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold">Pay securely</span>
        <Lock width={13} height={13} className="text-accent" />
      </div>
      <div className="mt-2.5 flex gap-1.5 text-[0.625rem] font-extrabold">
        <span className="relative rounded-[3px] bg-accent px-2.5 py-1.5 text-white">
          UPI
          <span className="hiw-pop absolute -right-1.5 -top-1.5 grid size-4 place-items-center rounded-full bg-white text-accent shadow" style={d(0)}>
            <Check width={10} height={10} strokeWidth={3} />
          </span>
        </span>
        <span className="rounded-[3px] border border-line-strong px-2.5 py-1.5 text-muted">Card</span>
        <span className="rounded-[3px] border border-line-strong px-2.5 py-1.5 text-muted">Net banking</span>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-xs">
        <span className="text-muted">12-Week Fat Loss</span>
        <span className="font-display font-extrabold">₹1,999</span>
      </div>
      <span className="mt-2.5 block rounded-[3px] bg-accent py-2 text-center text-[0.6875rem] font-extrabold uppercase tracking-[0.08em] text-white">Pay ₹1,999</span>
    </div>
  );
}

function Start() {
  return (
    <div className={`${win} space-y-2.5`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold">Today</span>
        <span className="rounded-[2px] bg-accent/12 px-1.5 py-0.5 text-[0.5625rem] font-extrabold uppercase tracking-wider text-accent-text">Day 14</span>
      </div>
      <div className="flex items-center gap-2.5">
        <span className="hiw-pop grid size-6 shrink-0 place-items-center rounded-full bg-[#1a9a4a] text-white" style={d(0)}>
          <Check width={13} height={13} strokeWidth={3} />
        </span>
        <span className="min-w-0 text-xs">
          <span className="block font-bold">Breakfast</span>
          <span className="block truncate text-[0.625rem] text-muted">Moong dal chilla · 280 kcal</span>
        </span>
      </div>
      <div className="flex items-center gap-2.5">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-white">
          <Play width={10} height={10} />
        </span>
        <span className="min-w-0 text-xs">
          <span className="block font-bold">Workout</span>
          <span className="block truncate text-[0.625rem] text-muted">Upper body · 35 min</span>
        </span>
      </div>
      <div className="flex items-center gap-2.5 opacity-50">
        <span className="size-6 shrink-0 rounded-full border-2 border-line-strong" />
        <span className="min-w-0 text-xs">
          <span className="block font-bold">Dinner</span>
          <span className="block truncate text-[0.625rem] text-muted">Paneer bhurji · 380 kcal</span>
        </span>
      </div>
    </div>
  );
}

function Track() {
  return (
    <div className="space-y-2.5">
      <div className={win}>
        <div className="flex items-start justify-between">
          <span className="text-xs font-extrabold">Weekly check-in</span>
          <span className="font-display text-sm font-extrabold text-accent">−2.4 kg</span>
        </div>
        <svg viewBox="0 0 120 34" className="mt-2 h-8 w-full overflow-visible" fill="none" aria-hidden="true">
          <polyline className="hiw-draw" pathLength={1} points="2,6 20,9 38,12 56,11 74,19 92,22 118,28" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="flex items-start gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-[3px] bg-accent text-[0.625rem] font-extrabold text-white">C</span>
        <span className="hiw-pop rounded-xl rounded-tl-none bg-white/95 px-3 py-2 text-[0.6875rem] font-semibold leading-snug text-[#071c37]" style={d(1.6)}>
          Great week! Let&apos;s add a little protein at breakfast.
        </span>
      </div>
    </div>
  );
}

const art: Record<StepArtKey, () => React.JSX.Element> = { choose: Choose, pay: Pay, start: Start, track: Track };

export function StepArt({ kind }: { kind: StepArtKey }) {
  const Art = art[kind];
  return (
    <div aria-hidden="true" className="relative flex min-h-[12.75rem] flex-col justify-center overflow-hidden rounded-xl bg-panel p-4">
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(70% 90% at 90% 0%, rgb(219 70 66 / 0.35), transparent 70%)" }} />
      <div className="relative">
        <Art />
      </div>
    </div>
  );
}
