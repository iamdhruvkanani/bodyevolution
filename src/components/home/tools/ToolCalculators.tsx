"use client";

import Link from "@/i18n/Link";
import { useEffect, useState, type ReactNode } from "react";
import { GoalLink } from "@/components/home/plans/GoalLink";
import { SaveResult } from "@/components/tools/SaveResult";
import { MacroResult } from "@/components/tools/MacroResult";
import { ArrowRight, Calculator, Chart, Dumbbell, Leaf } from "@/components/ui/Icons";
import { bmiBands, bmiCaveat, disclaimer, goalOptions, privacyNote, toolList, type ToolId } from "@/content/tools";
import {
  ACTIVITY, LIMITS, SPLITS, bmi, bmiBand, bmr, calorieTarget, healthyRange, macroSplit, maintenanceCalories, proteinRange, round,
  type ActivityId, type CalorieGoal, type Sex, type SplitId,
} from "@/lib/calculators";
import { track } from "@/lib/track";

const icons = { chart: Chart, leaf: Leaf, dumbbell: Dumbbell, calculator: Calculator };
const inputCls =
  "min-h-12 w-full rounded-[3px] border border-line-strong bg-background px-4 pr-12 text-base outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus-visible:outline-offset-0 aria-invalid:border-accent";

/** Keep only digits and one dot, so "7 2,5" cannot break the maths */
const clean = (v: string) => v.replace(",", ".").replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 6);
const num = (v: string) => (v === "" || v === "." ? NaN : parseFloat(v));
const inRange = (n: number, r: { min: number; max: number }) => n >= r.min && n <= r.max;

function Field({ label, unit, value, onChange, limits, id }: { label: string; unit: string; value: string; onChange: (v: string) => void; limits: { min: number; max: number }; id: string }) {
  const n = num(value);
  const bad = value !== "" && !inRange(n, limits);
  return (
    <div>
      <label htmlFor={id} className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">{label}</label>
      <div className="relative mt-1.5">
        <input id={id} type="text" inputMode="decimal" autoComplete="off" value={value} onChange={(e) => onChange(clean(e.target.value))} aria-invalid={bad} aria-describedby={bad ? `${id}-err` : undefined} className={inputCls} placeholder={`${limits.min} to ${limits.max}`} />
        <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">{unit}</span>
      </div>
      {bad && <p id={`${id}-err`} className="mt-1 text-xs font-semibold text-accent-text">Enter {limits.min} to {limits.max} {unit}.</p>}
    </div>
  );
}

function Choice<T extends string>({ label, value, options, onChange, cols = "grid-cols-2" }: { label: string; value: T; options: readonly { id: T; label: string; hint?: string }[]; onChange: (v: T) => void; cols?: string }) {
  return (
    <div>
      <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted" id={`ch-${label}`}>{label}</p>
      <div role="radiogroup" aria-labelledby={`ch-${label}`} className={`mt-1.5 grid gap-2 ${cols}`}>
        {options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className="min-h-12 rounded-[3px] border border-line-strong px-3 py-1.5 text-left text-sm font-bold transition-colors hover:border-accent aria-checked:border-accent aria-checked:bg-accent aria-checked:text-white">
            {o.label}
            {o.hint && <span className="block text-[0.6875rem] font-medium opacity-70">{o.hint}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

const Big = ({ children, unit }: { children: ReactNode; unit?: string }) => (
  <p className="flex items-end gap-2">
    <span className="font-display text-6xl font-extrabold leading-none tabular-nums md:text-7xl">{children}</span>
    {unit && <span className="pb-1.5 text-base font-semibold text-white/60">{unit}</span>}
  </p>
);

const goalToPlan = { lose: "fat-loss", gain: "muscle-gain" } as const;

/** Where a result leads: to the plans on the page (first Home page) or to a consultation (everywhere else) */
export type NextStepKind = "plans" | "consult";

function NextStep({ goal, kind }: { goal: CalorieGoal | null; kind: NextStepKind }) {
  const cls = "btn-brick !min-h-12 w-full";
  if (kind === "consult") {
    return (
      <div className="mt-6 border-t border-white/12 pt-5">
        <Link href={goal && goal !== "maintain" ? `/book-consultation?goal=${goalToPlan[goal]}` : "/book-consultation"} className={cls}>
          Turn this into a plan <ArrowRight width={16} height={16} />
        </Link>
        <p className="mt-2.5 text-center text-xs text-white/60">Talk it through with your coach on Google Meet.</p>
      </div>
    );
  }
  return (
    <div className="mt-6 space-y-2.5 border-t border-white/12 pt-5">
      {goal && goal !== "maintain" ? (
        <GoalLink goal={goalToPlan[goal]} className={cls}>
          See {goal === "lose" ? "fat loss" : "muscle gain"} plans <ArrowRight width={16} height={16} />
        </GoalLink>
      ) : (
        <Link href="#plans" className={cls}>Browse all plans <ArrowRight width={16} height={16} /></Link>
      )}
      <Link href="/book-consultation" className="flex min-h-11 items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-white/75 transition-colors hover:text-white">
        Talk to a coach about your result <ArrowRight width={14} height={14} />
      </Link>
    </div>
  );
}

/** BMI scale: four coloured zones with a marker where you are */
function BmiScale({ value }: { value: number }) {
  const MIN = 14, MAX = 36;
  const zones = [
    { to: 18.5, c: bmiBands.under.color }, { to: 23, c: bmiBands.healthy.color },
    { to: 25, c: bmiBands.over.color }, { to: MAX, c: bmiBands.obese.color },
  ];
  let from = MIN;
  const pos = Math.max(0, Math.min(100, ((value - MIN) / (MAX - MIN)) * 100));
  return (
    <div className="mt-6" aria-hidden="true">
      <div className="relative">
        <div className="flex h-2.5 overflow-hidden rounded-[2px]">
          {zones.map((z) => { const w = ((z.to - from) / (MAX - MIN)) * 100; from = z.to; return <i key={z.to} style={{ width: `${w}%`, background: z.c }} />; })}
        </div>
        <span className="absolute -top-1.5 h-5 w-1 -translate-x-1/2 rounded-[1px] bg-white shadow-[0_0_0_1.5px_#071c37] transition-[left] duration-500" style={{ left: `${pos}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-[0.625rem] font-semibold text-white/50"><span>14</span><span>18.5</span><span>23</span><span>25</span><span>36</span></div>
    </div>
  );
}

/**
 * The calculators in one card. `tools` picks which ones are offered and
 * `next` where a result leads.
 */
export function ToolCalculators({
  tools = toolList,
  initial = "bmi",
  next = "plans",
}: {
  tools?: readonly { id: ToolId; label: string; icon: keyof typeof icons }[];
  initial?: ToolId;
  next?: NextStepKind;
}) {
  const [tool, setTool] = useState<ToolId>(initial);
  const [sex, setSex] = useState<Sex>("male");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [activity, setActivity] = useState<ActivityId>("light");
  const [goal, setGoal] = useState<CalorieGoal>("lose");
  const [split, setSplit] = useState<SplitId>("balanced");
  const full = tool === "calories" || tool === "macros"; // needs age, sex and activity too

  const a = num(age), h = num(height), w = num(weight);
  const okH = inRange(h, LIMITS.height), okW = inRange(w, LIMITS.weight), okA = inRange(a, LIMITS.age);
  const ready = tool === "bmi" ? okH && okW : full ? okH && okW && okA : okW;

  // Counts that a result was seen, never the numbers
  useEffect(() => {
    if (ready && next === "consult") track("tool_result", { tool });
  }, [ready, next, tool]);

  const reset = () => { setAge(""); setHeight(""); setWeight(""); };

  let result: ReactNode = null;
  if (ready) {
    if (tool === "bmi") {
      const v = bmi(w, h), band = bmiBands[bmiBand(v)], [lo, hi] = healthyRange(h);
      result = (
        <>
          <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-white/60">Your BMI</p>
          <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-2">
            <Big>{v.toFixed(1)}</Big>
            <span className="mb-1.5 rounded-[3px] px-2.5 py-1 text-xs font-extrabold uppercase tracking-[0.1em] text-white" style={{ background: band.color }}>{band.label}</span>
          </div>
          <BmiScale value={v} />
          <p className="mt-5 text-sm leading-relaxed text-white/80">{band.text}</p>
          <p className="mt-3 text-sm text-white/80">Healthy range for {h} cm: <strong className="text-white">{lo.toFixed(0)} to {hi.toFixed(0)} kg</strong>.</p>
          <p className="mt-3 text-xs leading-relaxed text-white/50">{bmiCaveat}</p>
          <NextStep kind={next} goal={bmiBand(v) === "under" ? "gain" : bmiBand(v) === "healthy" ? "maintain" : "lose"} />
          {next === "consult" && <SaveResult tool={tool} title="My BMI" lines={[`BMI: ${v.toFixed(1)}`, band.label, `Healthy range for ${h} cm: ${lo.toFixed(0)} to ${hi.toFixed(0)} kg`]} />}
        </>
      );
    } else if (tool === "macros") {
      const b = bmr(sex, w, h, a), m = maintenanceCalories(b, activity), t = calorieTarget(m, goal, sex);
      const macros = macroSplit(round(t.target), w, goal, split);
      result = (
        <>
          <MacroResult macros={macros} goal={goal} resting={round(b)} maintenance={round(m)} floored={t.floored ? (sex === "male" ? "1,500" : "1,200") : null} />
          <NextStep kind={next} goal={goal} />
          {next === "consult" && <SaveResult tool={tool} title="My daily macros" lines={[goalOptions.find((o) => o.id === goal)!.label, `Calories: ${round(t.target).toLocaleString("en-IN")} kcal`, `Protein: ${macros.protein.grams} g`, `Carbs: ${macros.carbs.grams} g`, `Fat: ${macros.fat.grams} g`]} />}
        </>
      );
    } else if (tool === "calories") {
      const b = bmr(sex, w, h, a), m = maintenanceCalories(b, activity), t = calorieTarget(m, goal, sex);
      result = (
        <>
          <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-white/60">{goal === "lose" ? "To lose fat, aim for" : goal === "gain" ? "To build muscle, aim for" : "To stay the same, eat about"}</p>
          <div className="mt-3"><Big unit="kcal / day">{round(t.target).toLocaleString("en-IN")}</Big></div>
          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-[3px] bg-white/8 p-3"><dt className="text-[0.625rem] font-bold uppercase tracking-[0.12em] text-white/55">Resting (BMR)</dt><dd className="mt-1 font-display text-lg font-extrabold">{round(b).toLocaleString("en-IN")}</dd></div>
            <div className="rounded-[3px] bg-white/8 p-3"><dt className="text-[0.625rem] font-bold uppercase tracking-[0.12em] text-white/55">Maintenance</dt><dd className="mt-1 font-display text-lg font-extrabold">{round(m).toLocaleString("en-IN")}</dd></div>
          </dl>
          {t.floored && <p className="mt-4 text-xs leading-relaxed text-[#f0a23a]">Your target is held at a safe minimum of {sex === "male" ? "1,500" : "1,200"} kcal. Eating less than that needs a doctor&apos;s guidance.</p>}
          <p className="mt-4 text-xs leading-relaxed text-white/50">A starting point, not a prescription. Track how you feel and how your weight changes over 2 to 3 weeks, then adjust.</p>
          <NextStep kind={next} goal={goal} />
          {next === "consult" && <SaveResult tool={tool} title="My daily calories" lines={[goalOptions.find((o) => o.id === goal)!.label, `Calories: ${round(t.target).toLocaleString("en-IN")} kcal`]} />}
        </>
      );
    } else {
      const [lo, hi] = proteinRange(w, goal);
      result = (
        <>
          <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-white/60">Your daily protein</p>
          <div className="mt-3"><Big unit="g / day">{lo} to {hi}</Big></div>
          <p className="mt-5 text-sm leading-relaxed text-white/80">Spread over 3 to 4 meals, that is roughly <strong className="text-white">{Math.round(lo / 4)} to {Math.round(hi / 3)} g</strong> each. Dal, paneer, curd, eggs, chicken, fish and soya all count.</p>
          <p className="mt-3 text-xs leading-relaxed text-white/50">If you have kidney problems, ask your doctor before raising protein.</p>
          <NextStep kind={next} goal={goal} />
          {next === "consult" && <SaveResult tool={tool} title="My daily protein" lines={[goalOptions.find((o) => o.id === goal)!.label, `Protein: ${lo} to ${hi} g`]} />}
        </>
      );
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      {/* Tool switcher */}
      <div role="tablist" aria-label="Choose a calculator" className={`grid border-b border-line ${tools.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
        {tools.map((t) => {
          const Icon = icons[t.icon]; const active = tool === t.id;
          return (
            <button key={t.id} id={`tool-tab-${t.id}`} role="tab" type="button" aria-selected={active} aria-controls="tool-panel" tabIndex={active ? 0 : -1} onClick={() => setTool(t.id)} className="goal-tab flex min-h-14 items-center justify-center gap-2 !px-2" data-active={active}>
              <Icon width={17} height={17} className={`text-accent ${tools.length === 4 ? "hidden sm:block" : ""}`} /> {t.label}
            </button>
          );
        })}
      </div>

      <div id="tool-panel" role="tabpanel" aria-labelledby={`tool-tab-${tool}`} className="grid md:grid-cols-2">
        {/* Inputs */}
        <form onSubmit={(e) => e.preventDefault()} className="space-y-5 p-5 md:p-7" noValidate>
          {full && <Choice<Sex> label="Sex" value={sex} onChange={setSex} options={[{ id: "male", label: "Male" }, { id: "female", label: "Female" }]} />}
          <div className="grid grid-cols-2 gap-4">
            {tool !== "protein" && <Field id="t-height" label="Height" unit="cm" value={height} onChange={setHeight} limits={LIMITS.height} />}
            <Field id="t-weight" label="Weight" unit="kg" value={weight} onChange={setWeight} limits={LIMITS.weight} />
            {full && <Field id="t-age" label="Age" unit="yrs" value={age} onChange={setAge} limits={LIMITS.age} />}
          </div>
          {full && <Choice<ActivityId> label="Activity" value={activity} onChange={setActivity} options={ACTIVITY} />}
          {tool !== "bmi" && <Choice<CalorieGoal> label="Your goal" value={goal} onChange={setGoal} options={goalOptions} cols="grid-cols-3" />}
          {tool === "macros" && <Choice<SplitId> label="Eating style" value={split} onChange={setSplit} options={SPLITS} cols="grid-cols-3" />}
          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-xs text-muted">{privacyNote}</p>
            {(age || height || weight) && <button type="button" onClick={reset} className="shrink-0 text-xs font-extrabold uppercase tracking-[0.1em] text-accent-text hover:underline">Clear</button>}
          </div>
        </form>

        {/* Result */}
        <div className="bg-panel p-5 text-white md:p-7" aria-live="polite">
          {result ?? (next === "consult" ? (
            <div className="flex h-full items-center gap-5 md:flex-col md:justify-center md:gap-8 md:py-6 md:text-center">
              {/* An empty plate, waiting for your numbers */}
              <svg viewBox="0 0 100 100" aria-hidden="true" className="size-20 shrink-0 -rotate-90 opacity-45 md:size-44">
                {[["#ef7873", 26, 0], ["#6fa8dc", 48, 28], ["#f0a23a", 22, 78]].map(([c, len, at]) => <circle key={c} cx="50" cy="50" r="42" fill="none" stroke={String(c)} strokeWidth="9" pathLength={100} strokeDasharray={`${Number(len)} 100`} strokeDashoffset={-Number(at)} />)}
              </svg>
              <div>
                <p className="font-display text-xl font-extrabold leading-snug md:text-2xl">Your numbers appear here.</p>
                <p className="mt-1.5 leading-relaxed text-white/75">Fill in {tool === "protein" ? "your weight" : tool === "bmi" ? "your height and weight" : "your height, weight and age"} to see them.</p>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[14rem] flex-col justify-center">
              <span aria-hidden="true" className="mb-4 flex gap-1"><i className="h-[3px] w-5 rounded-[1px] bg-accent" /><i className="h-[3px] w-2.5 rounded-[1px] bg-accent" /></span>
              <p className="font-display text-xl font-extrabold leading-snug">Your result appears here.</p>
              <p className="mt-2 text-sm leading-relaxed text-white/60">Fill in {tool === "protein" ? "your weight" : tool === "bmi" ? "your height and weight" : "your details"} and it updates as you type.</p>
            </div>
          ))}
        </div>
      </div>
      <p className="border-t border-line px-5 py-3 text-[0.6875rem] leading-relaxed text-muted md:px-7">{disclaimer}</p>
    </div>
  );
}
