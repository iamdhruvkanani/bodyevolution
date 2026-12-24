import Link from "@/i18n/Link";
import { ArrowRight } from "@/components/ui/Icons";
import { bundle, saving } from "@/content/plans";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Diet plan + workout program at one price. Used on the Home page and the Diet Plans page. */
export function BundleBanner({ className = "mt-12" }: { className?: string }) {
  return (
    <div className={className}>
      <div className="grid items-center gap-8 rounded-2xl bg-panel p-6 text-white md:grid-cols-[1.2fr_0.8fr] md:p-10">
        <div>
          <p className="eyebrow !text-[#ef7873]">Bundle and save</p>
          <h3 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight text-balance md:text-4xl">{bundle.title}</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70 md:text-base">{bundle.body}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em]">
            <span className="rounded-[3px] border border-white/25 px-3 py-2">Diet plan</span>
            <span aria-hidden="true" className="text-[#ef7873]">+</span>
            <span className="rounded-[3px] border border-white/25 px-3 py-2">Workout program</span>
            <span aria-hidden="true" className="text-[#ef7873]">=</span>
            <span className="rounded-[3px] bg-accent px-3 py-2 text-white">One price</span>
          </div>
        </div>
        <div className="md:text-right">
          <p className="flex items-baseline gap-3 md:justify-end">
            <span className="font-display text-4xl font-extrabold leading-none md:text-5xl">{rupee(bundle.price)}</span>
            {bundle.was > bundle.price && <span className="text-base text-white/55 line-through">{rupee(bundle.was)}</span>}
          </p>
          {bundle.was > bundle.price && <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#ef7873]">Save {saving(bundle)}%</p>}
          <Link href="/diet-plans" className="btn-brick mt-6 !min-h-12 w-full md:w-auto md:!px-8">
            Build my bundle <ArrowRight width={16} height={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
