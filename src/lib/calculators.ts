/**
 * The maths behind the free tools. Plain functions with no UI, so they are easy to check.
 *
 * Sources (shown to visitors on the page):
 *  - BMI = weight (kg) / height (m)^2, with the WHO Asia-Pacific cut-offs that
 *    Indian guidelines use: under 18.5 underweight, 18.5 to 22.9 healthy,
 *    23 to 24.9 overweight, 25 and above obese.
 *  - Calories: Mifflin-St Jeor equation for resting energy (BMR), multiplied by an
 *    activity factor for daily needs.
 *  - Protein: grams per kg of body weight by goal.
 *  - Macros: the calorie target above, split into protein (by body weight and
 *    goal), fat (a share of calories) and carbs (whatever is left).
 *    1 g protein = 4 kcal, 1 g carbs = 4 kcal, 1 g fat = 9 kcal.
 * These are estimates for healthy adults, not medical advice.
 */
export type Sex = "male" | "female";
export type CalorieGoal = "lose" | "maintain" | "gain";

export const LIMITS = {
  age: { min: 18, max: 80 },
  height: { min: 120, max: 220 }, // cm
  weight: { min: 30, max: 250 }, // kg
} as const;

export const bmi = (kg: number, cm: number) => kg / Math.pow(cm / 100, 2);

export type BmiBand = "under" | "healthy" | "over" | "obese";
export const bmiBand = (v: number): BmiBand => (v < 18.5 ? "under" : v < 23 ? "healthy" : v < 25 ? "over" : "obese");

/** Weight range (kg) that gives a healthy BMI (18.5 to 22.9) at this height */
export const healthyRange = (cm: number): [number, number] => {
  const m2 = Math.pow(cm / 100, 2);
  return [18.5 * m2, 22.9 * m2];
};

/** Resting energy, Mifflin-St Jeor (kcal/day) */
export const bmr = (sex: Sex, kg: number, cm: number, age: number) => 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);

export const ACTIVITY = [
  { id: "desk", label: "Mostly sitting", hint: "Desk job, little exercise", factor: 1.2 },
  { id: "light", label: "Lightly active", hint: "Exercise 1 to 3 days a week", factor: 1.375 },
  { id: "moderate", label: "Moderately active", hint: "Exercise 3 to 5 days a week", factor: 1.55 },
  { id: "very", label: "Very active", hint: "Hard exercise 6 to 7 days a week", factor: 1.725 },
] as const;
export type ActivityId = (typeof ACTIVITY)[number]["id"];

export const maintenanceCalories = (b: number, activity: ActivityId) => b * ACTIVITY.find((a) => a.id === activity)!.factor;

const FLOOR: Record<Sex, number> = { male: 1500, female: 1200 };

/** Daily target for a goal: about 20% below to lose, about 10% above to gain. Never below a safe floor. */
export function calorieTarget(maintenance: number, goal: CalorieGoal, sex: Sex) {
  const raw = goal === "lose" ? maintenance * 0.8 : goal === "gain" ? maintenance * 1.1 : maintenance;
  const floored = goal === "lose" && raw < FLOOR[sex];
  return { target: floored ? FLOOR[sex] : raw, floored };
}

const PER_KG: Record<CalorieGoal, [number, number]> = {
  maintain: [0.8, 1.0],
  lose: [1.2, 1.6],
  gain: [1.6, 2.0],
};

/** Protein range in grams per day, rounded to the nearest 5 */
export const proteinRange = (kg: number, goal: CalorieGoal): [number, number] => {
  const [lo, hi] = PER_KG[goal];
  const r5 = (n: number) => Math.round(n / 5) * 5;
  return [r5(kg * lo), r5(kg * hi)];
};

/** Share of daily calories from fat, by eating style. All sit inside the usual 20 to 35% range. */
export const SPLITS = [
  { id: "balanced", label: "Balanced", hint: "25% fat", fat: 0.25 },
  { id: "low-carb", label: "Lower carb", hint: "35% fat", fat: 0.35 },
  { id: "high-carb", label: "Higher carb", hint: "20% fat", fat: 0.2 },
] as const;
export type SplitId = (typeof SPLITS)[number]["id"];

/** One protein figure per goal, inside the range that proteinRange() shows */
const PROTEIN_PER_KG: Record<CalorieGoal, number> = { maintain: 1.0, lose: 1.6, gain: 1.8 };
/** Protein never takes more than this share of calories, so higher body weights still get a sensible split */
const PROTEIN_MAX_SHARE = 0.35;

export type Macro = { grams: number; share: number };
export type Macros = { kcal: number; protein: Macro; carbs: Macro; fat: Macro };

/** Split a daily calorie target into grams of protein, carbs and fat */
export function macroSplit(kcal: number, kg: number, goal: CalorieGoal, split: SplitId): Macros {
  const proteinKcal = Math.min(PROTEIN_PER_KG[goal] * kg * 4, PROTEIN_MAX_SHARE * kcal);
  const fatKcal = SPLITS.find((s) => s.id === split)!.fat * kcal;
  const carbsKcal = kcal - proteinKcal - fatKcal;
  const macro = (energy: number, perGram: number): Macro => ({ grams: Math.round(energy / perGram), share: energy / kcal });
  return { kcal, protein: macro(proteinKcal, 4), carbs: macro(carbsKcal, 4), fat: macro(fatKcal, 9) };
}

export const round = (n: number, step = 10) => Math.round(n / step) * step;
