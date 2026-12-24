/**
 * FAQ: edit this file to change the questions on the Home page.
 *
 * Answers are written from the project plan only. Things you still need to
 * decide are NOT answered here on purpose (refund policy, how many devices one
 * login works on, how long access lasts, exact reschedule rules). Add those
 * questions once you have decided, and ask your lawyer to check the refund and
 * health answers.
 *
 * To add a question: copy an entry into the right category.
 * `link` is optional: a button-style link under the answer.
 */
import { features } from "@/config/features";
import { derive, live } from "@/lib/live";
export type FaqCategory = "buying" | "content" | "membership" | "consult" | "health";

export const faqCategories: { id: FaqCategory; label: string }[] = [
  { id: "buying", label: "Buying" },
  { id: "content", label: "Plans & videos" },
  { id: "membership", label: "Membership" },
  { id: "consult", label: "Consultations" },
  { id: "health", label: "Health & privacy" },
];

export type FaqItem = {
  id: string;
  category: FaqCategory;
  q: string;
  a: string;
  link?: { label: string; href: string };
};

const faqsText = live<FaqItem[]>("faqs", [
  // Buying
  {
    id: "get-plan",
    category: "buying",
    q: "How do I get my plan after paying?",
    a: "Instantly. Your plan appears in your account the moment payment goes through. You can read it online or download it as a PDF.",
  },
  {
    id: "payment-methods",
    category: "buying",
    q: "Which payment methods can I use?",
    a: "UPI, debit and credit cards, net banking and wallets, all through Razorpay. Your card details never touch our website.",
  },
  {
    id: "need-account",
    category: "buying",
    q: "Do I need an account to buy?",
    a: "Yes. You sign in with your mobile number or email, so your plans, videos and progress stay together in one place.",
  },
  {
    id: "receipt",
    category: "buying",
    q: "Will I get a receipt?",
    a: "Yes. You get a receipt by email after every payment, and your orders stay listed in your account.",
  },
  // Plans & videos
  {
    id: "which-plan",
    category: "content",
    q: "How do I choose the right diet plan?",
    a: "Start with your goal: fat loss, muscle gain, PCOS or diabetes-friendly eating. Then pick the length and veg or non-veg. Each plan shows a sample day so you can see what you will get.",
    link: { label: "Find your plan", href: "#plans" },
  },
  {
    id: "video-download",
    category: "content",
    q: "Can I download the workout videos?",
    a: "Videos stream on this website for logged-in buyers only, so your access stays protected. Your email appears faintly on the video to discourage sharing.",
  },
  {
    id: "slow-data",
    category: "content",
    q: "Will the videos work on slow mobile data?",
    a: "Yes. Videos adjust their quality to your connection, so they keep playing on slower data, and the whole site is built to work well on a phone.",
  },
  {
    id: "resume",
    category: "content",
    q: "Can I pick up where I left off?",
    a: "Yes. Programs are arranged by week and day. The site remembers where you stopped and lets you mark each workout done.",
  },
  // Membership
  {
    id: "member-gets",
    category: "membership",
    q: "What does a membership include?",
    a: `The full workout video library, new content every month, {member-only diet plans, }weekly check-ins, priority support and private progress tracking.`,
    link: { label: "See membership", href: "#membership" },
  },
  {
    id: "renewal",
    category: "membership",
    q: "Does my membership renew by itself?",
    a: "Yes, so your access never lapses. We send a reminder before every renewal, and you can cancel before it renews.",
  },
  {
    id: "cancel",
    category: "membership",
    q: "Can I upgrade, downgrade or cancel?",
    a: "Yes, any time, from your account. You do not need to email anyone.",
  },
  {
    id: "failed-payment",
    category: "membership",
    q: "What if a renewal payment fails?",
    a: "Your access pauses until the payment goes through. We will remind you so you can fix it quickly.",
  },
  // Consultations
  {
    id: "consult-how",
    category: "consult",
    q: "How does a consultation work?",
    a: "Pick a time, pay to confirm your slot, and meet on Google Meet. Afterwards you get your session notes and a personal plan in your account.",
    link: { label: "Book a consultation", href: "/book-consultation" },
  },
  {
    id: "consult-remind",
    category: "consult",
    q: "Will I be reminded about my session?",
    a: "Yes. You get reminders 24 hours and 1 hour before, with your Google Meet link.",
  },
  {
    id: "consult-form",
    category: "consult",
    q: "Do I need to prepare anything?",
    a: "You fill in a short health and lifestyle form when you book, so your coach can plan your session before you meet.",
  },
  // Health & privacy
  {
    id: "medical",
    category: "health",
    q: "Is this medical advice?",
    a: "No. Plans and sessions are coaching guidance. If you have a medical condition, are pregnant, or take medication, check with your doctor before you start.",
  },
  {
    id: "photos-private",
    category: "health",
    q: "Who can see my progress photos?",
    a: "Only you and your coach. Photos are stored privately and are never shown publicly. Transformation stories on this site are shared only with the client's permission.",
  },
]);
/** Words in {braces} only show while diet plans are on sale */
export const faqs = derive(() => faqsText.map((f) => ({ ...f, a: f.a.replace(/\{([^}]+)\}/g, features.dietPlans ? "$1" : "") })));
