import { checkoutSteps } from "@/content/checkout";

/** Cart, Your details, Pay. `current` is 1 to 3. */
export function Steps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol aria-label="Checkout steps" className="flex items-center gap-2 text-[0.6875rem] font-extrabold uppercase tracking-[0.12em]">
      {checkoutSteps.map((s, i) => {
        const n = i + 1;
        const done = n < current, active = n === current;
        return (
          <li key={s} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            {i > 0 && <span aria-hidden="true" className={`h-[3px] w-5 rounded-[1px] sm:w-8 ${done || active ? "bg-accent" : "bg-line-strong"}`} />}
            <span className={`grid size-6 place-items-center rounded-[3px] text-xs ${active || done ? "bg-accent text-white" : "border border-line-strong text-muted"}`}>{n}</span>
            <span className={`${active ? "text-foreground" : "text-muted"} ${active ? "" : "hidden sm:inline"}`}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}
