import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

/** Checkout. Payment (Razorpay) is connected in Phase 1; until then it stops at a clear preview notice. */
export default function CheckoutPage() {
  return <CheckoutView />;
}
