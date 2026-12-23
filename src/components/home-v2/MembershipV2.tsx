import Link from "@/i18n/Link";
import { ArrowRight, Check } from "@/components/ui/Icons";
import { home } from "@/content/home";
import { benefits, perMonth, tiers, trial } from "@/content/membership";

/** Membership in one band: what it is, the lowest monthly price, one button. All the details are on /membership. */
export function MembershipV2() {
  const best = tiers.reduce((a, b) => (perMonth(b) < perMonth(a) ? b : a));
  const monthly = tiers.find((t) => t.id === "monthly")!;
  return (
    <section id="membership" className="scroll-mt-28 pb-16 md:pb-24">
      <div className="container-page">
        <div data-reveal="up" className="grid gap-10 rounded-2xl bg-panel p-7 text-white md:p-12 lg:grid-cols-[1.25fr_auto] lg:items-center lg:gap-20">
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">{home.membership.title}</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-white/75 md:text-lg">{home.membership.intro}</p>
            <ul className="mt-6 grid gap-x-8 gap-y-2.5 text-[0.95rem] font-semibold sm:grid-cols-2">
              {benefits.slice(0, 4).map((b) => (
                <li key={b.title} className="flex items-center gap-2.5"><Check width={17} height={17} className="shrink-0 text-[#ef7873]" /> {b.title}</li>
              ))}
            </ul>
          </div>
          <div className="border-t border-white/15 pt-8 lg:border-l lg:border-t-0 lg:py-2 lg:pl-14 lg:pt-2">
            <p className="flex items-baseline gap-2"><span className="font-display text-6xl font-extrabold leading-none">₹{perMonth(best)}</span><span className="font-semibold text-white/75">a month</span></p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/75">On the {best.name.toLowerCase()} plan, ₹{best.price.toLocaleString("en-IN")} {best.months === 12 ? "a year" : `every ${best.months} months`}. Or ₹{monthly.price} month to month.</p>
            <Link href="/membership" className="btn-brick mt-6 !min-h-12 w-full sm:w-auto">Compare plans <ArrowRight width={16} height={16} /></Link>
            {trial.enabled && <p className="mt-4 text-sm font-semibold">First 7 days free for new members.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
