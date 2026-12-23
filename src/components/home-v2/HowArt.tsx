import type { CSSProperties, ReactNode } from "react";
import { Check, Dumbbell, Leaf, Lock, Phone } from "@/components/ui/Icons";
import { consultation } from "@/content/booking";

const i = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;
const card = "rounded-xl border border-line bg-background p-4 text-foreground shadow-[0_18px_36px_-24px_rgb(7_28_55/0.6)] sm:p-5";
const chip = "rounded-[3px] border border-line-strong px-2.5 py-1.5";

function Form() {
  return (
    <div className={card}>
      <div className="flex gap-1.5">{[0, 1, 2, 3, 4, 5].map((n) => <i key={n} className="h-1.5 flex-1 overflow-hidden rounded-[1px] bg-foreground/12">{n < 3 && <b className="mo-grow block h-full bg-accent" style={i(n)} />}</i>)}</div>
      <p className="mt-4 text-sm font-bold">Main goal</p>
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-bold">
        <span className="mo-pop flex items-center gap-1.5 rounded-[3px] bg-accent px-2.5 py-1.5 text-white" style={i(3)}><Check width={13} height={13} strokeWidth={3} /> Lose fat</span>
        <span className={chip}>Build muscle</span><span className={chip}>Get stronger</span>
      </div>
      <p className="mt-4 text-sm font-bold">You eat</p>
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-bold">
        <span className={chip}>Non-vegetarian</span>
        <span className="mo-pop flex items-center gap-1.5 rounded-[3px] bg-accent px-2.5 py-1.5 text-white" style={i(4)}><Check width={13} height={13} strokeWidth={3} /> Vegetarian</span>
      </div>
    </div>
  );
}
function Deposit() {
  return (
    <div className={card}>
      <p className="flex items-center justify-between text-sm font-bold">Booking deposit <Lock width={15} height={15} className="text-accent" /></p>
      <p className="mt-1 font-display text-5xl font-extrabold leading-none tabular-nums">₹{consultation.deposit}</p>
      <div className="mt-5 flex flex-wrap gap-1.5 text-xs font-bold">
        <span className="mo-pop flex items-center gap-1.5 rounded-[3px] bg-accent px-2.5 py-1.5 text-white" style={i(1)}><Check width={13} height={13} strokeWidth={3} /> UPI</span>
        <span className={chip}>Card</span><span className={chip}>Net banking</span>
      </div>
      <div className="relative mt-4 grid h-11 place-items-center overflow-hidden rounded-[3px] bg-accent/20"><b className="mo-grow absolute inset-0 bg-accent" style={i(3)} /><span className="relative text-sm font-bold text-white">Pay ₹{consultation.deposit}</span></div>
    </div>
  );
}
function Meet() {
  return (
    <div className="rounded-xl bg-[#071c37] p-3 text-white shadow-[0_18px_36px_-24px_rgb(7_28_55/0.9)]">
      <div className="relative grid aspect-[16/10] place-items-center rounded-lg bg-gradient-to-br from-[#17457f] to-[#0d2d57]">
        <span className="mo-pop grid size-20 place-items-center rounded-full bg-accent font-display text-2xl font-extrabold" style={i(0)}>YG</span>
        <span className="absolute bottom-2.5 left-3 text-xs font-semibold">{consultation.coach}</span>
        <span className="absolute left-3 top-3 flex items-center gap-1.5 text-xs font-semibold"><i className="live-dot size-2 rounded-full bg-[#ef7873]" /> On call</span>
        <span className="mo-pop absolute bottom-2.5 right-2.5 grid h-12 w-16 place-items-center rounded-md border-2 border-[#0d2d57] bg-[#e8edf4] text-xs font-bold text-[#071c37]" style={i(2)}>You</span>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {[0, 1, 2].map((n) => <i key={n} className="size-7 rounded-full bg-white/15" />)}
        <i className="grid h-7 w-11 place-items-center rounded-full bg-accent"><Phone width={14} height={14} /></i>
      </div>
    </div>
  );
}
function Plan() {
  const rows = [
    { t: "Breakfast", v: "Moong chilla, curd", Icon: Leaf },
    { t: "Lunch", v: "2 roti, dal, sabzi, salad", Icon: Leaf },
    { t: "Training", v: "Upper body, 40 min", Icon: Dumbbell },
    { t: "Dinner", v: "Paneer bhurji, 1 roti", Icon: Leaf },
  ];
  return (
    <div className={card}>
      <p className="flex items-baseline justify-between text-sm font-bold">Monday <span className="text-xs font-normal text-muted">Example</span></p>
      <ul className="mt-2 divide-y divide-line">
        {rows.map(({ t, v, Icon }, n) => (
          <li key={t} className="flex items-center gap-3 py-2.5">
            <Icon width={17} height={17} className="shrink-0 text-accent" />
            <span className="min-w-0 flex-1"><span className="block text-xs text-muted">{t}</span><span className="block truncate text-sm font-bold">{v}</span></span>
            <span className="mo-pop grid size-5 place-items-center rounded-[3px] bg-accent text-white" style={i(n)}><Check width={13} height={13} strokeWidth={3} /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Small drawings of each step. Decorative: the words beside them say the same. */
export const howArt: ReactNode[] = [<Form key="f" />, <Deposit key="d" />, <Meet key="m" />, <Plan key="p" />];
