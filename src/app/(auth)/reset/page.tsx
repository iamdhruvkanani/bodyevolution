import type { Metadata } from "next";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { ResetForm } from "@/components/auth/MailForms";

export const metadata: Metadata = { title: "Set a new password", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Where the emailed password link opens: /reset#secret */
export default function Page() {
  return <AuthFrame><ResetForm /></AuthFrame>;
}
