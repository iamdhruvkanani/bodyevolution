import { sampleStats } from "@/content/home";

export function StatsBand() {
  return (
    <section aria-label="Highlights" className="bg-[#071c37] text-white">
      <dl className="container-page grid grid-cols-2 gap-y-8 py-10 md:grid-cols-4 md:py-12">
        {sampleStats.map((s) => (
          <div key={s.label} className="flex flex-col text-center">
            <dt className="order-2 mt-1 text-xs font-semibold uppercase tracking-widest text-white/60">{s.label}</dt>
            <dd className="font-display text-3xl font-extrabold text-white md:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
