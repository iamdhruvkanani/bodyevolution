/**
 * DIET PLANS: edit this file to change the plans shown on the Home page.
 *
 * SAMPLE CONTENT for design review only. Names, prices, meals and calories
 * below are placeholders, NOT real offers. Replace with your real plans (and
 * later they load from the database / admin panel).
 *
 * To add a plan: copy an entry, change the id, and fill in the fields.
 * To remove a plan: delete its entry.
 * Photo: put a file in /public/images and set  photo: "/images/plan.jpg"
 * (leave it out to show the designed cover with the big week number).
 * The photos now set are STOCK PLACEHOLDERS from Pexels (see docs/IMAGE-CREDITS.md);
 * replace them with your own food photos before launch.
 */
import { derive, live } from "@/lib/live";
export type GoalId = "fat-loss" | "muscle-gain" | "pcos" | "diabetes";

export const goals: { id: GoalId; label: string; icon: "chart" | "dumbbell" | "heart" | "leaf" }[] = [
  { id: "fat-loss", label: "Lose fat", icon: "chart" },
  { id: "muscle-gain", label: "Build muscle", icon: "dumbbell" },
  { id: "pcos", label: "Manage PCOS", icon: "heart" },
  { id: "diabetes", label: "Diabetes care", icon: "leaf" },
];

export type Meal = { time: string; meal: string; kcal: number };

export type Plan = {
  id: string;
  name: string;
  goal: GoalId;
  weeks: number;
  /** Which food styles the plan comes in */
  diet: ("veg" | "non-veg")[];
  /** One line: who it is for */
  forWho: string;
  /** Three short ticks: what is inside */
  inside: [string, string, string];
  price: number;
  /** Original price, shown struck through */
  was: number;
  tag?: string;
  photo?: string;
  /** Which part of a photo stays in view when it is cropped, e.g. "50% 40%" (default centre) */
  photoPosition?: string;
  /** true = not on the website */
  hidden?: boolean;
  /** One example day, shown under "See a sample day" */
  sampleDay: Meal[];
};

const allPlans = live<Plan[]>("plans", [
  {
    id: "12-week-fat-loss",
    photo: "/images/stock/plan-12-week-fat-loss.jpg",
    photoPosition: "50% 50%",
    name: "12-Week Fat Loss",
    goal: "fat-loss",
    weeks: 12,
    diet: ["veg", "non-veg"],
    forWho: "For steady, sustainable fat loss without crash diets.",
    inside: ["Day-by-day Indian meal plan", "Weekly grocery list", "Recipes and easy swaps"],
    price: 1999,
    was: 2999,
    tag: "Best seller",
    sampleDay: [
      { time: "7:30 am", meal: "Warm water, soaked almonds", kcal: 60 },
      { time: "9:00 am", meal: "Moong dal chilla with mint chutney", kcal: 280 },
      { time: "1:00 pm", meal: "2 roti, dal, seasonal sabzi, salad, curd", kcal: 480 },
      { time: "5:00 pm", meal: "Roasted chana, green tea", kcal: 150 },
      { time: "8:00 pm", meal: "Paneer bhurji, 1 roti, cucumber salad", kcal: 380 },
    ],
  },
  {
    id: "4-week-kickstart",
    photo: "/images/stock/plan-4-week-kickstart.jpg",
    photoPosition: "50% 58%",
    name: "4-Week Kickstart",
    goal: "fat-loss",
    weeks: 4,
    diet: ["veg", "non-veg"],
    forWho: "A short, structured reset to build the habit.",
    inside: ["28 days of simple meals", "Portion guide", "Starter grocery list"],
    price: 799,
    was: 999,
    sampleDay: [
      { time: "8:00 am", meal: "Oats upma with vegetables", kcal: 260 },
      { time: "11:00 am", meal: "Apple, handful of peanuts", kcal: 180 },
      { time: "1:30 pm", meal: "Brown rice, rajma, salad", kcal: 460 },
      { time: "5:00 pm", meal: "Sprouts chaat", kcal: 170 },
      { time: "8:00 pm", meal: "Vegetable khichdi, curd", kcal: 380 },
    ],
  },
  {
    id: "8-week-lean-muscle",
    photo: "/images/stock/plan-8-week-lean-muscle.jpg",
    photoPosition: "50% 50%",
    name: "8-Week Lean Muscle",
    goal: "muscle-gain",
    weeks: 8,
    diet: ["non-veg"],
    forWho: "High-protein eating to build muscle alongside training.",
    inside: ["Protein-first meal plan", "Pre and post-workout meals", "Weekly grocery list"],
    price: 1499,
    was: 1999,
    sampleDay: [
      { time: "7:30 am", meal: "3 egg omelette, 2 brown bread, banana", kcal: 520 },
      { time: "11:00 am", meal: "Curd, nuts, fruit", kcal: 280 },
      { time: "2:00 pm", meal: "Chicken curry, rice, dal, salad", kcal: 720 },
      { time: "5:30 pm", meal: "Peanut butter toast, milk", kcal: 360 },
      { time: "9:00 pm", meal: "Grilled fish or chicken, 2 roti, sabzi", kcal: 560 },
    ],
  },
  {
    id: "veg-muscle-builder",
    photo: "/images/stock/plan-veg-muscle-builder.jpg",
    photoPosition: "50% 50%",
    name: "Vegetarian Muscle Builder",
    goal: "muscle-gain",
    weeks: 8,
    diet: ["veg"],
    forWho: "Build muscle on a vegetarian diet, with enough protein.",
    inside: ["Vegetarian high-protein plan", "Protein source guide", "Weekly grocery list"],
    price: 1499,
    was: 1999,
    sampleDay: [
      { time: "7:30 am", meal: "Paneer paratha, curd", kcal: 480 },
      { time: "11:00 am", meal: "Soya chunks salad, fruit", kcal: 300 },
      { time: "2:00 pm", meal: "Chole, rice, roti, salad", kcal: 680 },
      { time: "5:30 pm", meal: "Peanut chikki, milk", kcal: 340 },
      { time: "9:00 pm", meal: "Tofu bhurji, 2 roti, dal", kcal: 560 },
    ],
  },
  {
    id: "pcos-reset",
    photo: "/images/stock/plan-pcos-reset.jpg",
    photoPosition: "50% 55%",
    name: "PCOS Reset",
    goal: "pcos",
    weeks: 8,
    diet: ["veg", "non-veg"],
    forWho: "Low-GI, hormone-friendly meals for PCOS.",
    inside: ["Cycle-friendly meal plan", "Foods to favour and limit", "Easy home recipes"],
    price: 1799,
    was: 2499,
    tag: "New",
    sampleDay: [
      { time: "8:00 am", meal: "Ragi dosa, sambar", kcal: 300 },
      { time: "11:00 am", meal: "Guava, pumpkin seeds", kcal: 150 },
      { time: "1:30 pm", meal: "2 jowar roti, palak dal, salad", kcal: 440 },
      { time: "5:00 pm", meal: "Spearmint tea, roasted makhana", kcal: 120 },
      { time: "8:00 pm", meal: "Grilled paneer or fish, sautéed greens", kcal: 380 },
    ],
  },
  {
    id: "diabetes-balance",
    photo: "/images/stock/plan-diabetes-balance.jpg",
    photoPosition: "50% 50%",
    name: "Diabetes-Friendly Balance",
    goal: "diabetes",
    weeks: 8,
    diet: ["veg", "non-veg"],
    forWho: "Balanced, low-GI meals to keep sugars steady.",
    inside: ["Low-GI Indian meal plan", "Portion and timing guide", "Eating-out tips"],
    price: 1799,
    was: 2499,
    sampleDay: [
      { time: "8:00 am", meal: "Besan chilla, mint chutney", kcal: 260 },
      { time: "11:00 am", meal: "Roasted chana, buttermilk", kcal: 140 },
      { time: "1:30 pm", meal: "Bajra roti, mixed sabzi, dal, salad", kcal: 420 },
      { time: "5:00 pm", meal: "Handful of almonds, green tea", kcal: 120 },
      { time: "8:00 pm", meal: "Dalia khichdi with vegetables, curd", kcal: 360 },
    ],
  },
]);
export const plans = derive(() => allPlans.filter((p) => !p.hidden));

/** Diet plan + workout program together. Sample prices. */
export const bundle = live("bundle", {
  title: "Diet plan + workout program. One price.",
  body: "Pair any plan with a workout program and save more than buying them apart.",
  price: 2999,
  was: 3998,
});

export const planTrust = [
  { label: "Instant access after payment", icon: "check" },
  { label: "Read online or download the PDF", icon: "download" },
  { label: "Secure Razorpay checkout", icon: "lock" },
  { label: "Works on any phone", icon: "phone" },
] as const;

export const saving = (p: { price: number; was: number }) => Math.round(((p.was - p.price) / p.was) * 100);
