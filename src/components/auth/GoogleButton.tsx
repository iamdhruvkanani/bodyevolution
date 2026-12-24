"use client";

import { useState, useSyncExternalStore } from "react";
import { Google } from "@/components/ui/Icons";
import { useLang } from "@/i18n/client";
import { googleStart } from "@/server/actions/account";

const noop = () => () => {};
/** Google refuses to sign people in inside the browsers of Instagram, Facebook and similar apps */
const inApp = () => /Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|Pinterest|LinkedInApp|; wv\)/i.test(navigator.userAgent);

export function GoogleButton({ purpose, invite, label = "Continue with Google" }: { purpose: "in" | "add" | "join"; invite?: string; label?: string }) {
  const lang = useLang();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const stuck = useSyncExternalStore(noop, inApp, () => false);
  if (stuck) return <p className="rounded-[3px] bg-foreground/[0.06] p-4 text-sm leading-relaxed text-muted">To use Google, open this page in Chrome or Safari. Google sign-in does not work inside this app.</p>;
  async function go() {
    setBusy(true);
    setError("");
    try {
      const r = await googleStart(purpose, invite, lang);
      if (r.url) return window.location.assign(r.url);
      setError(r.error ?? "");
    } catch {
      setError("That didn't go through. Check your connection and try again.");
    }
    setBusy(false);
  }
  return (
    <>
      <button type="button" onClick={go} disabled={busy} className="flex min-h-14 w-full items-center justify-center gap-3 rounded-[3px] border border-line-strong bg-white px-5 font-bold text-[#1f1f1f] transition-colors hover:border-accent disabled:opacity-60"><Google />{label}</button>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-accent-text">{error}</p>}
    </>
  );
}
