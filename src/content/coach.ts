/**
 * THE COACH: shown on the Home page and the About page.
 *
 * Only true, checkable facts belong here. Leave a value empty and it is hidden.
 * Photo: put the file in /public/images and set  photo: "/images/coach.jpg"
 */
import { live } from "@/lib/live";
export const coach = live("coach", {
  name: "Yash Gandhi",
  role: "Coach, Body Evolution",
  photo: undefined as string | undefined,
  /** In the coach's own words. Hidden until it is filled in. */
  message: "",
  /** Certificates, years of coaching, languages: [label, value]. Hidden until filled in. */
  facts: [] as [string, string][],

  intro: "Yash talks to you before writing anything. Your food, your health, your working day and your goal come first. The plan comes after.",
  approach: [
    { title: "You talk first", body: "Every client starts with a one-to-one call. No plan is handed out before it." },
    { title: "Your own kitchen", body: "Meals are built from what your home already cooks: roti, rice, dal, sabzi, and what you eat outside." },
    { title: "Safe before fast", body: "Your medical history shapes the plan, and your doctor's advice always comes first." },
  ],
});
