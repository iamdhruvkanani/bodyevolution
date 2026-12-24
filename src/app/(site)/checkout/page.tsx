import { CheckoutView } from "@/components/checkout/CheckoutView";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/checkout", () => ({ title: "Checkout", robots: { index: false, follow: false } }));

/** Checkout. Payment (Razorpay) is connected in Phase 1; until then it stops at a clear preview notice. */
export default function CheckoutPage() {
  return <CheckoutView />;
}
