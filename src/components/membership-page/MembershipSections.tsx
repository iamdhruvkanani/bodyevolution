import type { CSSProperties } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { RiseText } from "@/components/motion/RiseText";
import { benefits, tiers } from "@/content/membership";
import { programs } from "@/content/programs";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const nth = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;
export const H2 = ({ text }: { text: string }) => (
  <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text={text} /></h2>
);

/** What every member gets, beside two photos that move at different speeds */
export function Benefits() {
  const [a, b] = ["dumbbell-home", "calisthenics-pro"].map((id) => programs.find((p) => p.id === id));
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
      <div className="relative mb-10 md:mb-0 md:pb-16">
        {a?.photo && <div data-reveal="wipe" className="relative aspect-[4/3] w-[86%] overflow-clip rounded-2xl bg-panel md:aspect-[4/5] md:w-[74%]"><ParallaxPhoto src={a.photo} position={a.photoPosition} sizes="(min-width: 1024px) 34vw, 80vw" /></div>}
        {b?.photo && (
          <div className="px-view absolute -bottom-10 right-0 w-[44%] md:bottom-0 md:w-[46%]" style={{ ["--px" as string]: "-36px" } as CSSProperties}>
            <div data-reveal="wipe" style={nth(2)} className="relative aspect-square overflow-clip rounded-2xl border-4 border-background bg-panel md:aspect-[4/5]"><ParallaxPhoto src={b.photo} position={b.photoPosition} distance={20} sizes="(min-width: 1024px) 22vw, 44vw" /></div>
          </div>
        )}
      </div>
      <div>
        <H2 text="What every member gets." />
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {benefits.map((x, i) => (
            <li key={x.title} data-reveal="up" style={nth(i)} className="py-4 md:py-5">
              <h3 className="font-display text-lg font-extrabold md:text-xl">{x.title}</h3>
              <p className="mt-1 leading-relaxed text-muted">{x.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Every program bought one by one against a year of membership, as two bars. All figures come from the data. */
export function ValueCompare() {
  const apart = programs.reduce((s, p) => s + p.price, 0);
  const yearly = tiers.find((t) => t.id === "yearly")!;
  const max = Math.max(apart, yearly.price);
  const rows = [
    { label: `All ${programs.length} programs, bought one by one`, v: apart, cls: "bg-foreground/20" },
    { label: "A year of membership, all of them and every new one", v: yearly.price, cls: "bg-accent" },
  ];
  return (
    <div>
      <H2 text="Does it pay for itself?" />
      <dl data-reveal="play" className="mt-10 space-y-8">
        {rows.map((r, i) => (
          <div key={r.label}>
            <div className="flex items-end justify-between gap-6"><dt className="max-w-md font-semibold leading-snug md:text-lg">{r.label}</dt><dd className="font-display text-3xl font-extrabold leading-none tabular-nums md:text-5xl">{rupee(r.v)}</dd></div>
            <div aria-hidden="true" className="mt-3 h-4 md:h-6"><i style={{ ...nth(i * 3), width: `${(r.v / max) * 100}%` }} className={`mo-grow block h-full rounded-[3px] ${r.cls}`} /></div>
          </div>
        ))}
      </dl>
      <p data-reveal="up" className="mt-7 text-muted">{apart > yearly.price ? "If you only want one program, buying it alone costs less." : "If you only want a program or two, buying them alone costs less."}</p>
    </div>
  );
}
