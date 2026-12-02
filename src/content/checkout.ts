/**
 * CART AND CHECKOUT: the words and rules around them.
 *
 * SAMPLE CONTENT for design review. Coupon codes below are INVENTED examples.
 * Real coupons must be checked on the server when payments go live (a code that is
 * only checked in the browser can be bypassed). Ask your accountant about taxes
 * and invoices (GST) before launch; this page makes no tax claims.
 */
export const coupons = [
  { code: "WELCOME10", percent: 10, label: "10% off your order" },
  { code: "FIT15", percent: 15, label: "15% off your order" },
];

export const checkoutSteps = ["Cart", "Your details", "Pay"] as const;

export const paymentMethods = ["UPI", "Cards", "Net banking", "Wallets"];

export const previewNotice = "Preview only. Payment is not connected yet, so no money was taken and nothing was bought.";

export const consents = {
  terms: "I agree to the Terms of Service and Privacy Policy.",
  medical: "I understand these plans and programs are coaching guidance, not medical advice, and I will check with my doctor if I have a health condition.",
};

export const nextSteps = [
  { title: "Pay securely", body: "Choose UPI, card, net banking or a wallet on the next screen." },
  { title: "Get instant access", body: "Your plan, program or membership appears in your account at once." },
  { title: "Check your email", body: "Your receipt and sign-in link arrive within a minute." },
];
