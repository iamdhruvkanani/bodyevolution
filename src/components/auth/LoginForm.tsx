"use client";

import Link from "@/i18n/Link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Info } from "@/components/ui/Icons";
import { login } from "@/content/login";
import { sendCode, verifyCode, type Contact } from "@/lib/auth";
import { isEmail, isMobile, mobileDigits } from "@/lib/booking";

const LENGTH = 6;
const RESEND_AFTER = 30;
const inputCls = "min-h-14 w-full rounded-[3px] border border-line-strong bg-background px-4 text-lg outline-none transition-colors placeholder:text-muted/70 focus:border-accent aria-invalid:border-accent";

/** Two steps: mobile number or email, then the 6-digit code. */
export function LoginForm() {
  const router = useRouter();
  const [by, setBy] = useState<Contact["by"]>("mobile");
  const [value, setValue] = useState("");
  const [sent, setSent] = useState<{ to: Contact; preview: boolean } | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const contactRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sent) codeRef.current?.focus();
  }, [sent]);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  function swap(next: Contact["by"]) {
    setBy(next);
    setValue("");
    setError("");
  }

  async function request(to: Contact) {
    setBusy(true);
    setError("");
    try {
      const r = await sendCode(to);
      if (r.status === "error") return setError(r.message);
      setCode("");
      setWait(RESEND_AFTER);
      setSent({ to, preview: r.status === "preview" });
    } catch {
      setError("That didn't go through. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function submitContact(e: FormEvent) {
    e.preventDefault();
    const ok = by === "mobile" ? isMobile(value) : isEmail(value);
    if (!ok) {
      setError(by === "mobile" ? "Enter a 10-digit Indian mobile number." : "Enter a valid email address.");
      contactRef.current?.focus();
      return;
    }
    void request({ by, value: by === "mobile" ? `+91${mobileDigits(value)}` : value.trim().toLowerCase() });
  }

  async function check(full: string) {
    if (!sent || busy) return;
    if (full.length < LENGTH) {
      setError(`Enter all ${LENGTH} digits.`);
      codeRef.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await verifyCode(sent.to, full);
      if (r.status !== "error") return router.push("/dashboard");
      setError(r.message);
      setCode("");
      codeRef.current?.focus();
    } catch {
      setError("That didn't go through. Check your connection and try again.");
    }
    setBusy(false);
  }

  const errorLine = error && <p id="login-err" role="alert" className="mt-2 text-sm font-semibold text-accent-text">{error}</p>;

  if (sent) {
    const shown = sent.to.by === "mobile" ? sent.to.value.replace(/^\+91(\d{5})/, "+91 $1 ") : sent.to.value;
    return (
      <form key="code" noValidate onSubmit={(e) => { e.preventDefault(); void check(code); }} className="login-step">
        <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">{login.codeTitle}</h1>
        <p className="mt-3 text-muted">
          {sent.preview ? "For" : "We sent it to"} <strong className="break-all text-foreground">{shown}</strong>.{" "}
          <button type="button" onClick={() => { setSent(null); setError(""); setCode(""); }} className="min-h-8 font-semibold text-accent-text underline underline-offset-4">Change</button>
        </p>
        {sent.preview && <p role="status" className="mt-6 flex gap-2.5 rounded-[3px] bg-accent/10 p-4 text-sm leading-relaxed"><Info width={18} height={18} className="mt-0.5 shrink-0 text-accent" />{login.preview}</p>}

        <label htmlFor="login-code" className="mt-7 block text-[0.95rem] font-bold">6-digit code</label>
        {/* One real input over six drawn boxes, so pasting and SMS autofill just work */}
        <div className="group relative mt-2.5">
          <div aria-hidden="true" className="grid grid-cols-6 gap-2 sm:gap-2.5">
            {Array.from({ length: LENGTH }, (_, i) => (
              <span key={i} className={`grid h-15 place-items-center rounded-[3px] border bg-background font-display text-2xl font-extrabold tabular-nums transition-colors ${error ? "border-accent" : code[i] ? "border-foreground/50" : "border-line-strong"} ${i === Math.min(code.length, LENGTH - 1) ? "group-focus-within:border-accent group-focus-within:ring-2 group-focus-within:ring-accent" : ""}`}>{code[i]}</span>
            ))}
          </div>
          <input
            ref={codeRef}
            id="login-code"
            value={code}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, "").slice(0, LENGTH);
              setCode(next);
              setError("");
              if (next.length === LENGTH && next !== code) void check(next);
            }}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-err" : undefined}
            className="absolute inset-0 size-full cursor-text bg-transparent text-base text-transparent caret-transparent !outline-none selection:bg-transparent"
          />
        </div>
        {errorLine}
        <button type="submit" disabled={busy} className="btn-brick mt-7 !min-h-14 w-full disabled:opacity-60">{busy ? "Checking" : "Sign in"} <ArrowRight width={16} height={16} /></button>
        <button type="button" disabled={wait > 0 || busy} onClick={() => request(sent.to)} className="mt-3 min-h-11 w-full text-sm font-semibold text-accent-text disabled:text-muted">
          {wait > 0 ? `Send a new code in ${wait} s` : "Send a new code"}
        </button>
      </form>
    );
  }

  return (
    <form key="contact" noValidate onSubmit={submitContact} className="login-step">
      <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">{login.title}</h1>
      <p className="mt-3 text-muted">{login.intro}</p>

      <div role="group" aria-label="Sign in with" className="mt-8 grid grid-cols-2 gap-1.5 rounded-[5px] bg-foreground/[0.07] p-1.5">
        {(["mobile", "email"] as const).map((k) => (
          <button key={k} type="button" aria-pressed={by === k} onClick={() => by !== k && swap(k)} className="min-h-11 rounded-[3px] text-sm font-bold text-muted transition-colors hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm">{k === "mobile" ? "Mobile" : "Email"}</button>
        ))}
      </div>

      <label htmlFor="login-contact" className="mt-6 block text-[0.95rem] font-bold">{by === "mobile" ? "Mobile number" : "Email address"}</label>
      <div className="mt-2.5 flex">
        {by === "mobile" && <span aria-hidden="true" className="grid min-h-14 place-items-center rounded-l-[3px] border border-r-0 border-line-strong bg-foreground/[0.05] px-4 font-bold text-muted">+91</span>}
        <input
          key={by}
          ref={contactRef}
          id="login-contact"
          value={value}
          onChange={(e) => { setValue(by === "mobile" ? e.target.value.replace(/[^\d\s+-]/g, "") : e.target.value); setError(""); }}
          type={by === "mobile" ? "tel" : "email"}
          inputMode={by === "mobile" ? "numeric" : "email"}
          autoComplete={by === "mobile" ? "tel-national" : "email"}
          maxLength={by === "mobile" ? 16 : 200}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "login-err" : undefined}
          className={`${inputCls} ${by === "mobile" ? "rounded-l-none" : ""}`}
        />
      </div>
      {errorLine}
      <button type="submit" disabled={busy} className="btn-brick mt-6 !min-h-14 w-full disabled:opacity-60">Get my code <ArrowRight width={16} height={16} /></button>

      <p className="mt-8 border-t border-line pt-6 text-muted">New here? <Link href="/book-consultation" className="font-semibold text-accent-text underline underline-offset-4">Start with a consultation</Link></p>
    </form>
  );
}
