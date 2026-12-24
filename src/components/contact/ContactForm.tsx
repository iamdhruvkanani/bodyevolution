"use client";

import { useRef, useState } from "react";
import { Check, Info, Mail, Whatsapp } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import { useT } from "@/i18n/client";
import { emailLink, ourWhatsapp } from "@/lib/share";
import { track } from "@/lib/track";
import { sendMessage } from "@/server/actions/contact";

const topics = ["A consultation", "A workout program", "Membership", "Payment or refund", "Something else"];
const input = "min-h-12 w-full rounded-[3px] border border-line-strong bg-background px-4 text-base outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus-visible:outline-offset-0 aria-invalid:border-accent";

/**
 * With a mailbox set up (`mail`), the message goes straight to the team's inbox. Without one it opens
 * the visitor's own WhatsApp or email app with the message ready.
 */
export function ContactForm({ mail }: { mail: boolean }) {
  const t = useT();
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(topics[0]);
  const [text, setText] = useState("");
  const [email, setEmail] = useState("");
  const [bad, setBad] = useState(false);
  const [state, setState] = useState<{ busy?: boolean; done?: boolean; error?: string; email?: string }>({});
  const trap = useRef<HTMLInputElement>(null);
  const [soon, setSoon] = useState(false);

  async function sendHere() {
    if (state.busy) return;
    setState({ busy: true });
    const r = await sendMessage({ name, email, topic, text, website: trap.current?.value ?? "" }).catch(() => ({ ok: false as const, error: "That did not send. Please try again later.", field: undefined }));
    if (r.ok) {
      track("contact", { via: "form-site" });
      setText("");
      return setState({ done: true });
    }
    if (r.field === "text") setBad(true);
    setState(r.field === "email" ? { email: r.error } : r.field ? {} : { error: r.error });
    if (r.field) document.getElementById(`ct-${r.field}`)?.focus();
  }

  function send(via: "whatsapp" | "email") {
    if (!text.trim()) {
      setBad(true);
      document.getElementById("ct-text")?.focus();
      return;
    }
    const message = [`${t("Hello Body Evolution,")}`, text.trim(), `${t("About")}: ${t(topic)}`, name.trim() && `${t("From")}: ${name.trim()}`].filter(Boolean).join("\n\n");
    const href = via === "whatsapp" ? ourWhatsapp(message) : siteConfig.contactEmail && emailLink(`${t(topic)}, Body Evolution`, message, siteConfig.contactEmail);
    if (!href) return setSoon(true);
    track("contact", { via: `form-${via}` });
    if (via === "whatsapp") window.open(href, "_blank", "noopener");
    else window.location.href = href;
  }

  if (state.done) return (
    <div role="status" className="rounded-2xl border border-line bg-card p-6 shadow-card md:p-9">
      <span className="grid size-14 place-items-center rounded-[3px] bg-accent text-white"><Check width={28} height={28} strokeWidth={3} /></span>
      <h2 className="mt-6 font-display text-2xl font-extrabold tracking-tight md:text-3xl">Thank you. We have your message.</h2>
      <p className="mt-3 text-muted">We will reply to this address:</p>
      <p translate="no" className="break-all font-semibold">{email}</p>
      <button type="button" onClick={() => setState({})} className="btn-brick btn-brick--outline mt-7">Write another message</button>
    </div>
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (mail) void sendHere(); else send("whatsapp"); }} noValidate className="rounded-2xl border border-line bg-card p-6 shadow-card md:p-9">
      <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">Write to us.</h2>
      <fieldset className="mt-6">
        <legend className="font-bold">What is it about?</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {topics.map((x) => (
            <label key={x} className="flex min-h-11 cursor-pointer items-center rounded-[3px] border border-line-strong px-3.5 text-sm font-semibold transition-colors hover:border-accent has-checked:border-accent has-checked:bg-accent has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
              <input type="radio" name="topic" checked={topic === x} onChange={() => setTopic(x)} className="sr-only" />{x}
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="ct-name" className="mt-6 block font-bold">Your name</label>
      <input id="ct-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} className={`${input} mt-2`} />
      {mail && <>
        <label htmlFor="ct-email" className="mt-6 block font-bold">Email for our reply</label>
        <input id="ct-email" type="email" inputMode="email" required value={email} onChange={(e) => { setEmail(e.target.value); setState({}); }} autoComplete="email" maxLength={200} aria-invalid={state.email ? true : undefined} aria-describedby={state.email ? "ct-email-err" : undefined} className={`${input} mt-2`} />
        {state.email && <p id="ct-email-err" role="alert" className="mt-1.5 text-sm font-semibold text-accent-text">{state.email}</p>}
        <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input ref={trap} name="website" tabIndex={-1} autoComplete="off" /></label></div>
      </>}
      <label htmlFor="ct-text" className="mt-6 block font-bold">Your message</label>
      <textarea id="ct-text" rows={4} value={text} maxLength={1000} onChange={(e) => { setText(e.target.value); setBad(false); }} aria-invalid={bad || undefined} aria-describedby={bad ? "ct-err" : undefined} className={`${input} mt-2 resize-y py-3 leading-relaxed`} />
      {bad && <p id="ct-err" role="alert" className="mt-1.5 text-sm font-semibold text-accent-text">Write a few words first.</p>}
      {mail ? (
        <div className="mt-6 flex flex-wrap gap-2.5">
          <button type="submit" disabled={state.busy} className="btn-brick !min-h-13 grow"><Mail width={18} height={18} />{state.busy ? "Sending" : "Send message"}</button>
          {siteConfig.whatsapp && <button type="button" onClick={() => send("whatsapp")} className="btn-brick btn-brick--outline !min-h-13 grow"><Whatsapp width={18} height={18} />Use WhatsApp</button>}
        </div>
      ) : <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
        <button type="submit" className="btn-brick !min-h-13"><Whatsapp width={18} height={18} />Send on WhatsApp</button>
        <button type="button" onClick={() => send("email")} className="btn-brick btn-brick--outline !min-h-13"><Mail width={18} height={18} />Send by email</button>
      </div>}
      {state.error && <p role="alert" className="mt-5 flex gap-3 rounded-[3px] bg-accent/10 p-4 text-sm font-semibold leading-relaxed"><Info width={18} height={18} className="mt-0.5 shrink-0 text-accent" />{state.error}</p>}
      {mail ? null : soon ? (
        <p role="status" className="mt-5 flex gap-3 rounded-[3px] bg-accent/10 p-4 text-sm leading-relaxed"><Info width={18} height={18} className="mt-0.5 shrink-0 text-accent" />We are still setting this up, so your message was not sent. Please try again soon.</p>
      ) : (
        <p className="mt-4 text-sm text-muted">This opens your own app with the message ready to send.</p>
      )}
    </form>
  );
}
