import { CartView } from "@/components/cart/CartView";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/cart", () => ({ title: "Your cart", robots: { index: false, follow: false } }));

/** The cart. Pricing rules: src/lib/cart.ts. Storage: src/lib/cart-store.ts. Words: src/content/checkout.ts */
export default function CartPage() {
  return <CartView />;
}
