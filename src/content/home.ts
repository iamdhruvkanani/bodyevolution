/**
 * HOME PAGE: the words on the current Home page (src/components/home-v2/).
 * The original Home page has its own files (hero.ts, how-it-works.ts, faq.ts...) and is not affected.
 */
import { derive, live } from "@/lib/live";
import type { AccordionItem } from "@/components/ui/Accordion";
import { withDeposit } from "@/content/booking";

export const home = live("home", {
  hero: {
    before: "Change your ",
    accent: "lifestyle",
    after: ", not just your weight.",
    subline: "Talk to your coach first. Then get a food and training plan made for your body, your kitchen and your week.",
    goalsLabel: "I want to",
    /** Opens the booking form with this goal already picked */
    goals: [
      { label: "Lose fat", goal: "fat-loss", icon: "chart" },
      { label: "Build muscle", goal: "muscle-gain", icon: "dumbbell" },
      { label: "Manage PCOS", goal: "pcos", icon: "heart" },
      { label: "Eat well with diabetes", goal: "diabetes", icon: "leaf" },
    ] as const,
    // STOCK PLACEHOLDER (Pexels, see docs/IMAGE-CREDITS.md): replace with a photo of your own coach at work
    photo: "/images/stock/hero-coach.jpg",
    photoAlt: "A coach guiding a client through a workout in the gym",
    // Also a stock placeholder: replace with a real plate from one of your plans
    food: "/images/stock/plan-veg-muscle-builder.jpg",
    foodAlt: "A bowl of chickpeas, vegetables and brown bread",
  },
  how: { title: "First we talk. Then you get a plan.", intro: "Every client starts with a consultation, so nothing you follow is off the shelf." },
  results: { title: "Before and after.", intro: "Real clients, real change. Drag each photo to compare." },
  /** The reviews themselves: the admin, under Reviews. Hidden until there are three. */
  reviews: { title: "What clients say." },
  programs: {
    title: "Ready to train today?",
    intro: "Follow-along video programs, arranged by week and day. Start any time, with or without a consultation.",
    /** Three program ids from src/content/programs.ts */
    show: ["home-starter", "dumbbell-home", "strength-builder"],
  },
  membership: { title: "Every program, one membership.", intro: "The whole video library, new workouts each month, and weekly check-ins with your coach." },
  tools: { title: "Know your numbers.", intro: "Free calculators that run on your phone. Nothing you type is sent or saved." },
  faq: { title: "Before you book." },
  cta: { title: "Your plan starts with a conversation.", intro: "Tell us about your body, your food and your week. We take it from there." },
});

const homeFaqsText = live<AccordionItem[]>("homeFaqs", [
  { id: "call", q: "What happens on the consultation?", a: "You meet your coach one to one on Google Meet. You go through your form together, talk about your goal, health, food and routine, and agree what the plan should look like." },
  { id: "deposit", q: "What is the ₹{deposit} for?", a: "It is a deposit that books your time with the coach. You pay it at the end of the booking form, and your Google Meet link then arrives by email." },
  { id: "form", q: "What will the form ask me?", a: "Your goal, height and weight, medical history, medicines and allergies, what you eat on a normal day, your work, sleep and training, and the times that suit you. It is what your coach needs to prepare." },
  { id: "need", q: "Do I need a consultation to buy a workout program?", a: "No. Workout programs and membership are open to everyone. The consultation is for a plan written for you." },
  { id: "medical", q: "Is this medical advice?", a: "No. This is coaching. If you have a medical condition, are pregnant or take medication, check with your doctor before you start." },
]);
/** "{deposit}" becomes the current amount */
export const homeFaqs = derive(() => withDeposit(homeFaqsText));
