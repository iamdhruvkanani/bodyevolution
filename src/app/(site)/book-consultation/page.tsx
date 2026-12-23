import type { Metadata } from "next";
import { BookingForm } from "@/components/booking/BookingForm";
import { RiseText } from "@/components/motion/RiseText";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { consultation, consultSteps } from "@/content/booking";
import { statements } from "@/content/quotes";
import { alternatesFor } from "@/i18n/config";

export const metadata: Metadata = {
  title: "Book a consultation",
  description: `Talk one to one with ${consultation.coach} on ${consultation.where} before you get a plan. Fill in a short health and lifestyle form and book with a ₹${consultation.deposit} deposit.`,
  alternates: alternatesFor("/book-consultation"),
};

/** The booking form, with what happens next beside it. Questions and words: src/content/booking.ts */
export default function BookConsultationPage() {
  return (
    <>
      <section className="relative overflow-clip bg-surface">
        <VerseGhost verse={statements.close.sa} className="-bottom-3 right-0 hidden md:block" size="5.5rem" />
        <div className="container-page relative pb-10 pt-8 md:pb-32 md:pt-12">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Consultation" }]} />
          <h1 className="hero-rise mt-5 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl"><RiseText text={`Talk to ${consultation.coach}.`} /></h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">One to one on {consultation.where}. This form helps your coach prepare, so your time goes on you.</p>
        </div>
      </section>

      <div className="container-page grid grid-cols-[minmax(0,1fr)] items-start gap-14 py-10 md:py-16 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-20">
        <BookingForm />
        <aside aria-labelledby="next-h" className="rounded-2xl bg-panel p-6 text-white md:p-7 lg:sticky lg:top-28">
          <h2 id="next-h" className="font-display text-xl font-extrabold">What happens</h2>
          <ol className="mt-5 space-y-5">
            {consultSteps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-[3px] bg-accent font-display text-sm font-extrabold">{i + 1}</span>
                <div>
                  <h3 className="font-bold leading-snug">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/75">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 flex items-baseline justify-between border-t border-white/15 pt-5"><span className="font-semibold">Deposit today</span><span className="font-display text-3xl font-extrabold">₹{consultation.deposit}</span></p>
        </aside>
      </div>
    </>
  );
}
