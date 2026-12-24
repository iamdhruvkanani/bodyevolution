import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthFrame, AuthWait } from "@/components/auth/AuthFrame";
import { SignUpForm } from "@/components/auth/Forms";
import { SavedLang } from "@/components/LangMemory";
import { features } from "@/config/features";
import { hasDashboard } from "@/server/clients";
import { googleOn } from "@/server/google";
import { loadSite } from "@/server/site";

export const metadata: Metadata = { title: "Create an account", description: "Make a free Body Evolution account.", robots: { index: false, follow: false } };

export default function SignUpPage() {
  return <AuthFrame><Suspense fallback={<AuthWait />}><Form /></Suspense></AuthFrame>;
}
async function Form() {
  await loadSite();
  if (await hasDashboard()) redirect("/dashboard");
  if (!features.signUp) redirect("/login?why=closed");
  return <SavedLang><SignUpForm google={googleOn()} /></SavedLang>; // its own, because it arrives after the frame
}
