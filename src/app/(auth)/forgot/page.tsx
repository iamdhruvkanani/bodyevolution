import type { Metadata } from "next";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { ForgotForm } from "@/components/auth/MailForms";

export const metadata: Metadata = { title: "Forgot your password", robots: { index: false, follow: false } };

/** Asks for a link by email. See askPassword() in src/server/actions/account.ts */
export default function Page() {
  return <AuthFrame><ForgotForm /></AuthFrame>;
}
