import type { Metadata } from "next";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { ConfirmEmail } from "@/components/auth/MailForms";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Where the emailed confirmation link opens: /confirm#secret */
export default function Page() {
  return <AuthFrame><ConfirmEmail /></AuthFrame>;
}
