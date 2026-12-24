/** Words on the sign-in and sign-up pages (/login, /signup, /join). */
import { live } from "@/lib/live";
export const login = live("login", {
  title: "Welcome back.",
  intro: "Your plan and your coach are inside.",
  signUpTitle: "Create your account.",
  signUpIntro: "Free. Follow your training, log your progress and message your coach.",
  photo: "/images/stock/program-strength-builder.jpg", // stock placeholder
  photoPosition: "50% 30%",
  panelTitle: "Your plan, workouts and progress in one place.",
});

/** What went wrong, by the short code in the address (?why=). See src/app/auth/google/back/route.ts */
export const whys: Record<string, string> = {
  google: "Google sign-in did not work. Please try again.",
  cancelled: "Google sign-in was cancelled.",
  off: "This account is switched off. Please message us.",
  closed: "Sign-up is closed for now. Ask your coach for a private link.",
  password: "This email already has an account. Sign in with your password.",
  other: "That Google account is already used by another account here.",
  first: "You already have an account. Sign in, then open your private link again.",
  link: "This link has expired or was already used. Ask your coach for a new one.",
};
