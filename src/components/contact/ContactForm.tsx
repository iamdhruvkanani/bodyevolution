"use client";

import { useState } from "react";
import { Info, Mail, Whatsapp } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import { useT } from "@/i18n/client";
import { emailLink, ourWhatsapp } from "@/lib/share";
import { track } from "@/lib/track";

const topics = ["A consultation", "A workout program", "Membership", "Payment or refund", "Something else"];
const input = "min-h-12 w-full rounded-[3px] border border-line-strong bg-background px-4 text-base outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus-visible:outline-offset-0 aria-invalid:border-accent";

/** Writes the message for you and opens WhatsApp or your email app with it. Nothing passes through this website. */
export function ContactForm() {
  const t = useT();
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(topics[0]);
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);
  const [soon, setSoon] = useState(false);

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

  return (
    <form onSubmit={(e) => { e.preventDefault(); send("whatsapp"); }} noValidate className="rounded-2xl border border-line bg-card p-6 shadow-card md:p-9">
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
      <label htmlFor="ct-text" className="mt-6 block font-bold">Your message</label>
      <textarea id="ct-text" rows={4} value={text} maxLength={1000} onChange={(e) => { setText(e.target.value); setBad(false); }} aria-invalid={bad || undefined} aria-describedby={bad ? "ct-err" : undefined} className={`${input} mt-2 resize-y py-3 leading-relaxed`} />
      {bad && <p id="ct-err" role="alert" className="mt-1.5 text-sm font-semibold text-accent-text">Write a few words first.</p>}
      <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
        <button type="submit" className="btn-brick !min-h-13"><Whatsapp width={18} height={18} />Send on WhatsApp</button>
        <button type="button" onClick={() => send("email")} className="btn-brick btn-brick--outline !min-h-13"><Mail width={18} height={18} />Send by email</button>
      </div>
      {soon ? (
        <p role="status" className="mt-5 flex gap-3 rounded-[3px] bg-accent/10 p-4 text-sm leading-relaxed"><Info width={18} height={18} className="mt-0.5 shrink-0 text-accent" />We are still setting this up, so your message was not sent. Please try again soon.</p>
      ) : (
        <p className="mt-4 text-sm text-muted">This opens your own app with the message ready to send.</p>
      )}
    </form>
  );
}
