/**
 * FREE TOOLS: the words around the calculators on the Home page.
 * The maths is in src/lib/calculators.ts. Everything is calculated in the
 * visitor's browser: nothing is sent or saved, and the page says so.
 *
 * These are general estimates for healthy adults, not medical advice. Ask a
 * lawyer to check the disclaimer wording before launch.
 */
import type { BmiBand } from "@/lib/calculators";

export const toolsIntro = "Three quick calculators. Get your numbers in seconds, then see which plan fits.";

export const toolList = [
  { id: "bmi", label: "BMI", short: "Body mass index", icon: "chart" },
  { id: "calories", label: "Calories", short: "Daily calories", icon: "leaf" },
  { id: "protein", label: "Protein", short: "Daily protein", icon: "dumbbell" },
] as const;

/** The Free Tools page and the current Home page: the three above plus macros, which comes first */
export const allTools = [{ id: "macros", label: "Macros", short: "Protein, carbs and fat", icon: "calculator" }, toolList[1], toolList[0], toolList[2]] as const;
export type ToolId = (typeof allTools)[number]["id"];

/** How each number is worked out (shown beside the calculators) */
export const methods = [
  { name: "BMI", text: "Weight divided by height squared, with the WHO Asian cut-offs used in India: healthy 18.5 to 22.9, overweight from 23, obese from 25." },
  { name: "Calories", text: "The Mifflin-St Jeor equation for resting energy, multiplied by your activity level. Fat loss aims about 20% below, muscle gain about 10% above." },
  { name: "Protein", text: "Grams per kg of body weight: 0.8 to 1.0 to stay healthy, 1.2 to 1.6 to lose fat, 1.6 to 2.0 to build muscle." },
];

/** Full names, for links from other pages */
export const toolNames: Record<ToolId, string> = { macros: "Macro calculator", calories: "Calorie calculator", bmi: "BMI calculator", protein: "Protein calculator" };

/** Shown on the Free Tools page, above the three methods */
export const macroMethod = {
  name: "Macros",
  text: "Your calorie target from the Mifflin-St Jeor equation, split three ways. Protein is set by your weight and goal, fat is 20 to 35% of calories depending on the style you pick, and carbs fill the rest.",
};

/** The equation itself, for people who want to check the numbers */
export const mifflin = {
  male: "10 × weight (kg) + 6.25 × height (cm) − 5 × age + 5",
  female: "10 × weight (kg) + 6.25 × height (cm) − 5 × age − 161",
};

export const macroInfo = {
  protein: { label: "Protein", color: "#ef7873", foods: "Dal, paneer, curd, eggs, chicken, fish, soya" },
  carbs: { label: "Carbs", color: "#6fa8dc", foods: "Roti, rice, poha, oats, fruit, potato" },
  fat: { label: "Fat", color: "#f0a23a", foods: "Ghee, oil, nuts, seeds, coconut" },
} as const;

export const privacyNote = "Calculated on your device. Nothing you type is sent or saved.";
export const disclaimer =
  "These are general estimates for healthy adults, not medical advice. If you are pregnant, have a medical condition or take medication, speak to your doctor before changing how you eat.";

export const bmiBands: Record<BmiBand, { label: string; color: string; text: string }> = {
  under: { label: "Underweight", color: "#3b82c4", text: "Below the healthy range. If this is not intentional, a doctor or dietitian can help you find out why." },
  healthy: { label: "Healthy range", color: "#1a9a4a", text: "Within the healthy range for most adults. Keep building habits around food, strength and sleep." },
  over: { label: "Overweight", color: "#d98a1b", text: "Above the healthy range. Small, steady changes to food and activity usually work better than crash diets." },
  obese: { label: "Obese range", color: "#db4642", text: "On the Asian scale used in India, health risks start rising from a BMI of 25, earlier than on the Western scale. A steady plan, and a word with your doctor, are good next steps." },
};

export const bmiCaveat = "BMI cannot tell muscle from fat, so it can mislead people who lift weights. Use it as a rough guide, not a verdict.";

export const goalOptions = [
  { id: "lose", label: "Lose fat" },
  { id: "maintain", label: "Stay the same" },
  { id: "gain", label: "Build muscle" },
] as const;
