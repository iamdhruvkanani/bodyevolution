/**
 * HERO CONTENT: edit the words here; the layout is in
 * src/components/home/Hero.tsx and src/components/home/hero/.
 *
 * Nothing in this file is a performance claim. The "dashboard preview" cards
 * on the right are an EXAMPLE of what a client sees (they are labelled
 * "Example" on screen) and the proof line lists product facts only. Add real
 * ratings or client counts here once they are real.
 */
export const hero = {
  // Small line above the headline: what we sell, in three words each
  eyebrow: ["Diet plans", "Workout videos", "1:1 coaching"],

  // Headline in three parts so one word can be highlighted in coral.
  // Other options we considered:
  //   "Eat right. Train smart. Track everything."
  //   "Your transformation, planned and tracked."
  //   "Evolve your body. Own your routine."
  headline: {
    before: "Change your ",
    accent: "lifestyle",
    after: ", not just your weight.",
  },

  subline:
    "Expert-led diet plans, follow-along workout videos and one-to-one coaching, made for real life in India. Start in minutes, right from your phone.",

  // "I want to..." buttons. They link to the plans pages (filters come in Phase 1).
  goalsLabel: "I want to",
  goals: [
    { label: "Lose fat", href: "/diet-plans?goal=fat-loss", icon: "chart" },
    { label: "Build muscle", href: "/diet-plans?goal=muscle-gain", icon: "dumbbell" },
    { label: "Manage PCOS", href: "/diet-plans?goal=pcos", icon: "heart" },
    { label: "Diabetes care", href: "/diet-plans?goal=diabetes", icon: "leaf" },
  ],

  primary: { label: "Explore plans", href: "/#plans" },
  secondary: { label: "Book a consultation", href: "/book-consultation" },

  // Product facts, not claims
  proof: [
    { label: "Instant access", icon: "check" },
    { label: "UPI, cards & net banking", icon: "shield" },
    { label: "Fast on slow data", icon: "phone" },
  ],

  // Optional trainer photo. Leave undefined to show the brand artwork instead.
  // Put the file in /public and set e.g.  photo: "/images/trainer.jpg"
  photo: undefined as string | undefined,
  photoAlt: "Your coach, mid-workout",

  // The example dashboard cards (decorative)
  preview: {
    workout: { kicker: "Week 3 · Day 2", title: "Upper body strength", meta: "35 min · Home", dayOf: [2, 5] as [number, number] },
    checkin: { kicker: "Check-in", value: "-6.4 kg", note: "Since week 1" },
    streak: "12-day streak",
  },
};
