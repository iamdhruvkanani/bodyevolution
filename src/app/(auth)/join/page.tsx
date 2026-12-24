import type { Metadata } from "next";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { JoinForm } from "@/components/auth/JoinForm";

export const metadata: Metadata = { title: "Your private link", robots: { index: false, follow: false } };

/** Where a coach's private link opens. See src/server/clients.ts */
export default function JoinPage() {
  return <AuthFrame><JoinForm /></AuthFrame>;
}
