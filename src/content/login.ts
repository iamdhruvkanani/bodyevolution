/** Words on the sign-in page (/login). */
import { live } from "@/lib/live";
export const login = live("login", {
  title: "Welcome back.",
  intro: "Sign in with a one-time code. There is no password to remember.",
  codeTitle: "Enter your code.",
  photo: "/images/stock/program-strength-builder.jpg", // stock placeholder
  photoPosition: "50% 30%",
  panelTitle: "Your plan, workouts and progress in one place.",
  /** Shown until real sign-in is connected (src/lib/auth.ts). Remove it then. */
  preview: "Sign-in isn't connected yet, so no code was sent. Type any 6 digits to look around with sample data.",
});
