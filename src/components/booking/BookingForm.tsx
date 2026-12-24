"use client";

import Link from "@/i18n/Link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Booked } from "@/components/booking/Booked";
import { QuestionField } from "@/components/booking/QuestionField";
import { ArrowRight, Lock } from "@/components/ui/Icons";
import { bookingConsents, consultation, draftNote, draftNoteSending, review, steps } from "@/content/booking";
import { features } from "@/config/features";
import { cleanAnswers, checkStep, firstIncomplete, isAsked, notSent, readable, type Answers, type BookingResult, type Errors } from "@/lib/booking";
import { sendBooking } from "@/server/actions/booking";
import { clearDraft, getDraft, setAnswer, setStep, useDraft } from "@/lib/booking-draft";
import { useLang } from "@/i18n/client";
import { track } from "@/lib/track";

const without = (all: Errors, id: string): Errors => Object.fromEntries(Object.entries(all).filter(([k]) => k !== id));
const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** The consultation form: one topic at a time, then a review and the deposit. Questions: src/content/booking.ts */
export function BookingForm() {
  const LAST = steps.length; // the review step comes after all the questions
  const draft = useDraft();
  const { answers } = draft;
  const at = Math.min(Math.max(draft.step, 0), LAST);
  const step = steps[at]; // undefined on the review step

  const [errors, setErrors] = useState<Errors>({});
  const [agreed, setAgreed] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ at: number; preview: boolean; answers: Answers } | null>(null);
  const [problem, setProblem] = useState("");
  const lang = useLang();
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);

  // A goal button elsewhere on the site links here with ?goal=...: pick it, then tidy the address
  useEffect(() => {
    const goal = new URLSearchParams(window.location.search).get("goal");
    if (!goal) return;
    const known = steps.flatMap((s) => s.questions).find((q) => q.id === "goal")?.options?.some((o) => o.id === goal);
    if (known) setAnswer("goal", goal);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  function goTo(n: number) {
    setErrors({});
    setDone(null);
    setStep(n);
    // Wait for the new step to be on the page, then bring it into view and announce it
    requestAnimationFrame(() => {
      top.current?.scrollIntoView({ block: "start" });
      heading.current?.focus({ preventScroll: true });
    });
  }

  /** Move to the first problem: into its box, or onto its first choice */
  function focusError(id: string) {
    requestAnimationFrame(() => {
      const el = form.current?.querySelector<HTMLElement>(`[id="${id}"]`);
      (el?.matches("fieldset") ? el.querySelector<HTMLElement>("input") : el)?.focus();
      el?.scrollIntoView({ block: "center" });
    });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const latest = getDraft().answers;
    if (step) {
      const found = checkStep(step, latest);
      const first = step.questions.find((q) => found[q.id]);
      if (!first) {
        track("booking_step", { step: step.id });
        return goTo(at + 1);
      }
      setErrors(found);
      return focusError(`q-${first.id}`);
    }
    const missing = firstIncomplete(latest);
    if (missing !== -1) return goTo(missing);
    const notAgreed = Object.fromEntries(bookingConsents.filter((c) => !agreed[c.id]).map((c) => [c.id, "Please tick this to continue."]));
    setErrors(notAgreed);
    const firstBox = bookingConsents.find((c) => notAgreed[c.id]);
    if (firstBox) return focusError(`agree-${firstBox.id}`);
    setBusy(true);
    setProblem("");
    const result: BookingResult = features.takeBookings
      ? await sendBooking(cleanAnswers(latest), bookingConsents.map((c) => c.id), lang).catch(() => ({ status: "failed" as const, at: 0, message: "That did not send. Please try again, or message us." }))
      : notSent();
    setBusy(false);
    if (result.status === "failed") return setProblem(result.message);
    if (result.status === "taken") {
      setAnswer("slot", "");
      goTo(steps.findIndex((s) => s.questions.some((q) => q.type === "slot")));
      return setProblem("Someone just took that time. Please pick another.");
    }
    track("booking_pay", {});
    setDone({ at: result.at, preview: result.status === "preview", answers: latest });
    if (result.status === "saved") clearDraft(); // it is with the coach now, so nothing stays on this device
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  }

  const names = [...steps.map((s) => s.short), review.short];
  const reached = firstIncomplete(answers); // a finished step can be reopened from the bar

  if (done) return <div ref={top} className="scroll-mt-24"><Booked answers={done.answers} at={done.at} preview={done.preview} onBack={() => goTo(LAST)} /></div>;

  return (
    <div ref={top} className="scroll-mt-24">
      {/* Progress: the logo's bricks fill up as you go */}
      <nav aria-label="Form steps">
        <ol className="flex gap-1.5">
          {names.map((n, i) => {
            const open = i !== at && (i < at || reached === -1 || i <= reached);
            return (
              <li key={n} className="min-w-0 flex-1">
                <button type="button" disabled={!open} onClick={() => goTo(i)} aria-current={i === at ? "step" : undefined} className="group block min-h-11 w-full text-left disabled:cursor-default">
                  <span className={`block h-1.5 rounded-[2px] transition-colors ${i <= at ? "bg-accent" : "bg-foreground/15"}`} />
                  <span className={`mt-2 hidden truncate text-xs sm:block ${i === at ? "font-bold" : "font-semibold text-muted group-enabled:group-hover:text-accent-text"}`}>{n}</span>
                  <span className="sr-only sm:hidden">{n}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <form ref={form} onSubmit={submit} noValidate className="mt-6 md:mt-8">
        <p className="text-sm font-semibold text-accent-text">Step {at + 1} of {LAST + 1}</p>
        <h2 ref={heading} tabIndex={-1} className="mt-1 font-display text-2xl font-extrabold tracking-tight outline-none md:text-3xl">{step?.title ?? review.title}</h2>
        <p className="mt-2 text-muted">{step?.intro ?? review.intro}</p>

        {step ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5">
            {step.questions.filter((q) => isAsked(q, answers)).map((q) => (
              <div key={q.id} className={!q.half ? "col-span-2" : q.type === "number" ? "min-w-0" : "col-span-2 min-w-0 sm:col-span-1"}>
                <QuestionField
                  q={q}
                  value={answers[q.id]}
                  error={errors[q.id]}
                  onChange={(v) => {
                    setAnswer(q.id, v);
                    if (errors[q.id]) setErrors((all) => without(all, q.id));
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="mt-8 divide-y divide-line border-y border-line">
              {steps.map((s, i) => {
                const rows = s.questions.filter((q) => isAsked(q, answers)).map((q) => ({ q, text: readable(q, answers, lang) })).filter((r) => r.text);
                return (
                  <section key={s.id} aria-label={s.title} className="py-5">
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="font-display text-lg font-extrabold">{s.title}</h3>
                      <button type="button" onClick={() => goTo(i)} className="min-h-11 px-1 text-sm font-bold text-accent-text hover:underline">Edit<span className="sr-only"> {s.title}</span></button>
                    </div>
                    <dl className="mt-2 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                      {rows.map(({ q, text }) => (
                        <div key={q.id} className={q.type === "area" || text.length > 60 ? "sm:col-span-2" : ""}>
                          <dt className="text-muted">{q.label}</dt>
                          <dd translate={q.options || q.type === "slot" ? undefined : "no"} className="mt-0.5 whitespace-pre-line break-words font-semibold">{text}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                );
              })}
            </div>

            <fieldset className="mt-8 space-y-4">
              <legend className="mb-4 font-display text-lg font-extrabold">{features.takeBookings ? "Before you send" : "Before you pay"}</legend>
              {bookingConsents.map((c) => {
                const id = `agree-${c.id}`;
                const error = errors[c.id];
                return (
                  <div key={c.id}>
                    <label htmlFor={id} className="flex items-start gap-3 text-sm leading-relaxed">
                      <input
                        id={id} type="checkbox" checked={!!agreed[c.id]} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined}
                        onChange={(e) => {
                          const on = e.target.checked;
                          setAgreed((a) => ({ ...a, [c.id]: on }));
                          setErrors((all) => without(all, c.id));
                        }}
                        className="mt-0.5 size-5 shrink-0 accent-[#db4642]"
                      />
                      <span>{c.text}{c.id === "privacy" && <> See our <Link href="/privacy" className="font-semibold underline underline-offset-2 hover:text-accent-text">Privacy Policy</Link> and <Link href="/terms" className="font-semibold underline underline-offset-2 hover:text-accent-text">Terms</Link>.</>}</span>
                    </label>
                    {error && <p id={`${id}-err`} role="alert" className="mt-1 pl-8 text-sm font-semibold text-accent-text">{error}</p>}
                  </div>
                );
              })}
            </fieldset>
            <p className="mt-6 text-sm text-muted">Plans change? See how to move or cancel in our <Link href="/refund-policy" className="font-semibold underline underline-offset-2 hover:text-accent-text">Refund Policy</Link>.</p>
          </>
        )}

        {problem && <p role="alert" className="mt-8 rounded-[3px] bg-accent/10 p-4 font-semibold text-accent-text">{problem}</p>}

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          {at > 0 ? <button type="button" onClick={() => goTo(at - 1)} className="btn-brick btn-brick--outline !min-h-13">Back</button> : <span />}
          <button type="submit" disabled={busy} className="btn-brick !min-h-13 sm:!px-8">
            {step ? "Continue" : busy ? "Sending" : features.takeBookings ? "Send and hold my time" : `Pay ${rupee(consultation.deposit)} deposit`} <ArrowRight width={16} height={16} />
          </button>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm text-muted">
          <p className="flex items-start gap-2"><Lock width={15} height={15} className="mt-0.5 shrink-0" />{features.takeBookings ? draftNoteSending : draftNote}</p>
          {Object.keys(answers).length > 0 && (
            <button type="button" onClick={() => { clearDraft(); setAgreed({}); goTo(0); }} className="min-h-11 font-semibold underline underline-offset-2 hover:text-accent-text">Clear my answers</button>
          )}
        </div>
      </form>
    </div>
  );
}
