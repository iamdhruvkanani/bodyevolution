import type { Metadata } from "next";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { ReviewLink } from "@/components/reviews/ReviewLink";

export const metadata: Metadata = { title: "Write a review", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Where the private link for a review opens: /review#secret. See src/server/reviews.ts */
export default function Page() {
  return <AuthFrame><ReviewLink /></AuthFrame>;
}
