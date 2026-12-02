/**
 * HOW IT WORKS: edit the words here; the layout is in
 * src/components/home/HowItWorksSection.tsx and src/components/home/how/.
 *
 * The small screens drawn inside each step are ILLUSTRATIONS of the product
 * (sample plan names and prices, not real offers). Everything described is a
 * feature from the project plan.
 */
export type StepArtKey = "choose" | "pay" | "start" | "track";

export const howSteps: { title: string; body: string; art: StepArtKey }[] = [
  {
    title: "Choose your path",
    body: "Pick a diet plan, a workout program or a membership. Not sure? Start from your goal.",
    art: "choose",
  },
  {
    title: "Pay in a minute",
    body: "UPI, cards or net banking through Razorpay. Your card details never touch our website.",
    art: "pay",
  },
  {
    title: "Start right away",
    body: "Your plan and videos unlock the moment you pay. Read online or download the PDF.",
    art: "start",
  },
  {
    title: "Track and improve",
    body: "Log weight and photos, send a weekly check-in and get your coach's reply.",
    art: "track",
  },
];

export const howIntro = "No app to install. Everything works in your browser, on any phone.";

/** The second route: talk to the coach first */
export const consultPath = {
  title: "Prefer to talk first?",
  body: "Book a 1:1 video session and get a plan built around your body and routine.",
  steps: ["Pick a time that suits you", "Pay to confirm your slot", "Meet on Google Meet", "Get your notes and personal plan"],
  cta: { label: "Book consultation", href: "/book-consultation" },
};
