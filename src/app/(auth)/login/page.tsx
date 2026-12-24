import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthFrame, AuthWait } from "@/components/auth/AuthFrame";
import { SignInForm } from "@/components/auth/Forms";
import { SavedLang } from "@/components/LangMemory";
import { features } from "@/config/features";
import { whys } from "@/content/login";
import { hasDashboard } from "@/server/clients";
import { googleOn } from "@/server/google";
import { mailOn } from "@/server/mail";
import { loadSite } from "@/server/site";

export const metadata: Metadata = { title: "Log in", description: "Sign in to your Body Evolution account.", robots: { index: false, follow: false } };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return <AuthFrame><Suspense fallback={<AuthWait />}><Form searchParams={searchParams} /></Suspense></AuthFrame>;
}
async function Form({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  await loadSite();
  const q = await searchParams, then = q.join === "1" ? "join" : q.confirm === "1" ? "confirm" : undefined;
  if (await hasDashboard()) redirect(then ? `/${then}` : "/dashboard");
  return <SavedLang><SignInForm google={googleOn()} signUp={features.signUp} why={typeof q.why === "string" ? whys[q.why] : undefined} then={then} mail={mailOn()} /></SavedLang>; // its own, because it arrives after the frame
}
