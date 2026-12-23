import Image from "next/image";
import Link from "next/link";
import { LevelBricks } from "@/components/home/programs/LevelBricks";
import { Calendar, Chart, Check, Heart, Leaf, Play, Shield } from "@/components/ui/Icons";
import { features } from "@/config/features";
import { benefits, billingFootnote, billingSteps, monthlyPrice, perMonth, tiers } from "@/content/membership";
import { programs } from "@/content/programs";

const icons = { play: Play, calendar: Calendar, leaf: Leaf, chart: Chart, heart: Heart, shield: Shield };
const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight md:text-4xl">{children}</h2>
);

/** The six benefits, explained in full */
export function BenefitsGrid() {
  return (
    <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {benefits.map((b) => {
        const Icon = icons[b.icon];
        return (
          <li key={b.title} className="rounded-2xl border border-line bg-card p-6 shadow-card">
            <span className="grid size-11 place-items-center rounded-[3px] bg-accent text-white"><Icon width={21} height={21} /></span>
            <h3 className="mt-5 font-display text-lg font-extrabold">{b.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{b.body}</p>
          </li>
        );
      })}
      {benefits.length % 3 === 2 && (
        <li className="flex flex-col rounded-2xl bg-panel p-6 text-white">
          <h3 className="font-display text-lg font-extrabold">Want a plan made for you?</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/75">Membership is the video library. For food and training written around your body, talk to your coach.</p>
          <span className="mt-auto pt-5"><Link href="/book-consultation" className="btn-brick !min-h-11">Book a consultation</Link></span>
        </li>
      )}
    </ul>
  );
}

/** Every program a member gets, each linking to its page */
export function LibraryGrid() {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {programs.map((p) => (
        <li key={p.id}>
          <Link href={`/workout-programs/${p.id}`} className="group block overflow-hidden rounded-2xl border border-line bg-card transition-shadow hover:shadow-[0_20px_40px_-22px_rgb(7_28_55/0.4)]">
            <div className="relative aspect-[16/10] bg-panel">
              {p.photo && <Image src={p.photo} alt="" fill sizes="(min-width: 768px) 30vw, 46vw" className="object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: p.photoPosition }} />}
              <span className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" aria-hidden="true" />
              <span className="absolute bottom-2.5 left-3 text-[0.625rem] font-extrabold uppercase tracking-[0.14em] text-white">{p.weeks} weeks</span>
              <span className="absolute right-2.5 top-2.5 rounded-[2px] bg-white/95 px-1.5 py-1 text-[0.5625rem] font-extrabold uppercase tracking-wider text-[#071c37]">Included</span>
            </div>
            <div className="p-3.5 md:p-4">
              <LevelBricks level={p.level} tone="onLight" />
              <p className="mt-2 font-display text-sm font-bold leading-snug md:text-base">{p.name}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Buying every program one by one, against a year of membership. All figures come from the data. */
export function ValueCompare() {
  const separately = programs.reduce((s, p) => s + p.price, 0);
  const yearly = tiers.find((t) => t.id === "yearly")!;
  const quarterly = tiers.find((t) => t.id === "quarterly")!;
  const saved = separately - yearly.price;
  return (
    <div className="grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr]">
      <div className="rounded-2xl border border-line bg-card p-7">
        <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Buying separately</p>
        <p className="mt-4 font-display text-5xl font-extrabold leading-none">{rupee(separately)}</p>
        <p className="mt-3 text-sm text-muted">All {programs.length} programs, bought one by one, with no new content.</p>
      </div>
      <div aria-hidden="true" className="grid place-items-center font-display text-2xl font-extrabold text-accent md:px-2">vs</div>
      <div className="rounded-2xl bg-accent p-7 text-white">
        <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-white/85">{yearly.name} membership</p>
        <p className="mt-4 flex items-baseline gap-2">
          <span className="font-display text-5xl font-extrabold leading-none">{rupee(yearly.price)}</span>
          <span className="text-sm font-semibold text-white/85">for a year · {rupee(perMonth(yearly))} / month</span>
        </p>
        <p className="mt-3 text-sm">Every program and every new one we add{features.dietPlans ? ", plus member-only plans" : ""}.{saved > 0 ? ` You keep ${rupee(saved)}.` : ""}</p>
      </div>
      <p className="text-xs leading-relaxed text-muted md:col-span-3">
        Just want to try it? {quarterly.name} is {rupee(quarterly.price)} for three months, and Monthly is {rupee(monthlyPrice())}. Prices shown are sample figures.
      </p>
    </div>
  );
}

/** Billing explained as four plain steps */
export function BillingSteps() {
  return (
    <div>
      <ol className="mt-10 grid gap-8 md:grid-cols-4">
        {billingSteps.map((s, i) => (
          <li key={s.title} className="relative border-t-2 border-accent pt-5">
            <span className="grid size-9 place-items-center rounded-[3px] bg-accent font-display text-base font-extrabold text-white">{i + 1}</span>
            <h3 className="mt-4 font-display text-lg font-extrabold leading-snug">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 flex items-start gap-2.5 rounded-[3px] bg-foreground/[0.05] p-4 text-sm text-muted">
        <Check width={16} height={16} className="mt-0.5 shrink-0 text-accent" />
        {billingFootnote}
      </p>
    </div>
  );
}

