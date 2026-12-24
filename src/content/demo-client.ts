/**
 * DASHBOARD SAMPLE DATA. The client dashboard is a design preview until accounts
 * and the database exist (Phase 1 backend). Everything here is INVENTED: the
 * client, what they own, their progress and their orders. Real data will come from
 * the signed-in account.
 */
import { derive } from "@/lib/live";
import { coach } from "@/content/coach";
import type { CalorieGoal } from "@/lib/calculators";

export const demoClient = derive(() => ({
  name: "Asha Rao",
  first: "Asha",
  email: "asha@example.com",
  goal: "lose" as CalorieGoal,
  coach: coach.name,
}));

/** What the sample client owns */
export const owned = {
  plans: [{ id: "12-week-fat-loss", diet: "veg" as const, startedDaysAgo: 17 }],
  programs: [{ id: "strength-builder", startedDaysAgo: 17 }, { id: "home-starter", startedDaysAgo: 0 }],
  membership: { tier: "quarterly" as const, status: "Active", startedDaysAgo: 40, renewsInDays: 50 },
};

export const orders = [
  { id: "BE-10482", daysAgo: 40, items: ["Quarterly membership"], amount: 2499 },
  { id: "BE-10311", daysAgo: 17, items: ["12-Week Fat Loss"], amount: 1999 },
  { id: "BE-10110", daysAgo: 62, items: ["Home Starter"], amount: 999 },
];

/** A grocery list, grouped. Sample. */
export const grocery = [
  { group: "Grains and flours", items: ["Whole wheat atta", "Brown rice", "Oats", "Moong dal chilla mix"] },
  { group: "Dals and legumes", items: ["Moong dal", "Toor dal", "Chana (roasted)", "Rajma"] },
  { group: "Vegetables", items: ["Spinach", "Cucumber", "Seasonal sabzi", "Tomatoes", "Onions"] },
  { group: "Dairy and protein", items: ["Curd", "Paneer", "Milk", "Almonds"] },
];

export const seedWeights = [78.4, 78.0, 77.7, 77.2, 77.0, 76.5, 76.2, 76.0];
