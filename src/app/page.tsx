/**
 * Home page skeleton. Copy here is draft text so we can judge layout and
 * tone; real content, prices and photos get swapped in as they arrive.
 * Links to pages that are not built yet are intentionally absent.
 */

const offers = [
  {
    title: "Diet plans",
    body: "Ready-made 4, 8 and 12 week plans for fat loss, muscle gain, PCOS and diabetes-friendly eating, veg or non-veg.",
  },
  {
    title: "Workout programs",
    body: "Follow-along video programs by week and day, for home or gym, from beginner to advanced.",
  },
  {
    title: "Memberships",
    body: "The full video library plus new monthly content, billed monthly, quarterly or yearly.",
  },
  {
    title: "1:1 consultations",
    body: "Book a video session at a time that suits you and get a plan built around your body and routine.",
  },
];

const steps = [
  { n: "01", title: "Choose your path", body: "Pick a diet plan, a workout program, or a membership that has both." },
  { n: "02", title: "Get instant access", body: "Pay securely with UPI, card or net banking and start the same minute." },
  { n: "03", title: "Track your progress", body: "Log weight, measurements and photos, and send weekly check-ins." },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(46rem 34rem at 85% 0%, rgb(219 70 66 / 0.13), transparent 65%), radial-gradient(40rem 30rem at 0% 80%, rgb(219 70 66 / 0.06), transparent 65%)",
          }}
        />
        <div className="container-page relative py-16 md:py-28">
          <p className="eyebrow">Lifestyle changes that last</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
            Your transformation, <span className="text-accent">planned and tracked</span> in one place.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            Expert-led diet plans, workout video programs and one-to-one coaching, built for real
            life in India and available any time you need them.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#what-you-get" className="btn btn-primary">
              See what you get
            </a>
            <a href="#how-it-works" className="btn btn-ghost">
              How it works
            </a>
          </div>
        </div>
      </section>

      {/* What you get */}
      <section id="what-you-get" className="scroll-mt-20 bg-surface py-16 md:py-24">
        <div className="container-page">
          <p className="eyebrow">What you get</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            Everything for your journey, under one roof.
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {offers.map((o) => (
              <article key={o.title} className="rounded-2xl border border-line bg-card p-6 shadow-card">
                <h3 className="font-display text-lg font-bold">{o.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{o.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 py-16 md:py-24">
        <div className="container-page">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            Three simple steps.
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="border-t-2 border-accent pt-5">
                <span className="font-display text-sm font-bold text-accent-text">{s.n}</span>
                <h3 className="mt-2 font-display text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Placeholder for the Transformations / Reviews strip (Phase 4) */}
      <section className="bg-surface py-16 md:py-24">
        <div className="container-page">
          <p className="eyebrow">Real results</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            Client transformations and reviews will live here.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Before and after photos and testimonials are shared only with each client&apos;s
            permission. This section fills in once we have them.
          </p>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="py-16 md:py-24">
        <div className="container-page">
          <div className="rounded-3xl bg-[#071c37] px-6 py-12 text-center text-white md:px-12 md:py-16">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-tight md:text-4xl">
              Ready to start your evolution?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/75">
              Online store, memberships and consultation booking are being built right now.
            </p>
            <a href="#what-you-get" className="btn btn-primary mt-8">
              See what you get
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
