/**
 * WORKOUT PROGRAMS: edit this file to change the programs shown on the Home page.
 *
 * SAMPLE CONTENT for design review only. Names, lengths, prices and sessions
 * below are placeholders, NOT real offers. Replace with your real programs
 * (later they load from the database / admin panel).
 *
 * To add a program: copy an entry and change the id and fields.
 * To remove one: delete its entry.
 * Thumbnail: put an image in /public/images and set  photo: "/images/x.jpg".
 * The photos now set are STOCK PLACEHOLDERS from Pexels (see docs/IMAGE-CREDITS.md);
 * replace them with your own training footage stills before launch.
 * Trailer: when the video platform is connected, `trailer` will hold the video id.
 */
import { derive, live } from "@/lib/live";
export type Level = "beginner" | "intermediate" | "advanced";
export type Where = "home" | "gym";

export const levels: { id: Level; label: string; bricks: 1 | 2 | 3 }[] = [
  { id: "beginner", label: "Beginner", bricks: 1 },
  { id: "intermediate", label: "Intermediate", bricks: 2 },
  { id: "advanced", label: "Advanced", bricks: 3 },
];

export type Program = {
  id: string;
  name: string;
  level: Level;
  where: Where;
  weeks: number;
  daysPerWeek: number;
  minutes: number;
  /** Short: what you need, e.g. "None", "Dumbbells" */
  equipment: string;
  blurb: string;
  /** Monday to Sunday. A session name, or null for a rest day. */
  week: [string | null, string | null, string | null, string | null, string | null, string | null, string | null];
  price: number;
  was: number;
  tag?: string;
  /** A new week unlocks each Monday, keeping clients on track (optional feature) */
  weeklyUnlock?: boolean;
  photo?: string;
  /** Which part of the photo stays in view when cropped, e.g. "50% 40%" */
  photoPosition?: string;
  /** Framing for the wide photo on the program page and dashboard, where it differs */
  heroPosition?: string;
  trailer?: string;
  /** true = not on the website */
  hidden?: boolean;
};

const allPrograms = live<Program[]>("programs", [
  {
    id: "home-starter",
    photo: "/images/stock/program-home-starter.jpg",
    photoPosition: "50% 50%",
    name: "Home Starter",
    level: "beginner",
    where: "home",
    weeks: 6,
    daysPerWeek: 4,
    minutes: 30,
    equipment: "None",
    blurb: "Bodyweight basics to build the habit and a strong base.",
    week: ["Full body", null, "Core and mobility", null, "Full body", "Cardio", null],
    price: 999,
    was: 1499,
    tag: "Best for beginners",
    weeklyUnlock: true,
  },
  {
    id: "gym-foundations",
    photo: "/images/stock/program-gym-foundations.jpg",
    photoPosition: "50% 40%",
    name: "Gym Foundations",
    level: "beginner",
    where: "gym",
    weeks: 8,
    daysPerWeek: 3,
    minutes: 45,
    equipment: "Gym",
    blurb: "Learn the main machines and lifts with safe, simple form.",
    week: ["Full body", null, "Full body", null, "Full body", null, null],
    price: 1299,
    was: 1799,
    weeklyUnlock: true,
  },
  {
    id: "dumbbell-home",
    photo: "/images/stock/program-dumbbell-home.jpg",
    photoPosition: "50% 18%",
    name: "Dumbbell at Home",
    level: "intermediate",
    where: "home",
    weeks: 8,
    daysPerWeek: 4,
    minutes: 40,
    equipment: "Dumbbells",
    blurb: "Build real strength at home with one pair of dumbbells.",
    week: ["Upper body", "Lower body", null, "Upper body", "Lower body", null, null],
    price: 1299,
    was: 1799,
    weeklyUnlock: true,
  },
  {
    id: "strength-builder",
    photo: "/images/stock/program-strength-builder.jpg",
    photoPosition: "50% 24%",
    heroPosition: "50% 42%",
    name: "Strength Builder",
    level: "intermediate",
    where: "gym",
    weeks: 10,
    daysPerWeek: 4,
    minutes: 55,
    equipment: "Gym",
    blurb: "A push, pull and legs split to add size and strength.",
    week: ["Push", "Pull", null, "Legs", "Upper body", null, null],
    price: 1799,
    was: 2499,
    tag: "Most popular",
    weeklyUnlock: true,
  },
  {
    id: "athlete-engine",
    photo: "/images/stock/program-athlete-engine.jpg",
    photoPosition: "50% 40%",
    name: "Athlete Engine",
    level: "advanced",
    where: "gym",
    weeks: 12,
    daysPerWeek: 5,
    minutes: 65,
    equipment: "Gym",
    blurb: "Heavy lifting plus conditioning for experienced lifters.",
    week: ["Push", "Pull", "Legs", null, "Upper body", "Conditioning", null],
    price: 2199,
    was: 2999,
    weeklyUnlock: true,
  },
  {
    id: "calisthenics-pro",
    photo: "/images/stock/program-calisthenics-pro.jpg",
    photoPosition: "50% 42%",
    name: "Calisthenics Pro",
    level: "advanced",
    where: "home",
    weeks: 8,
    daysPerWeek: 5,
    minutes: 50,
    equipment: "Pull-up bar",
    blurb: "Skills and strength using only your own bodyweight.",
    week: ["Push", "Pull", null, "Legs", "Skills", "Core", null],
    price: 1599,
    was: 2199,
    tag: "New",
    weeklyUnlock: true,
  },
]);
export const programs = derive(() => allPrograms.filter((p) => !p.hidden));

export const programTrust = "Videos play only on this website for logged-in buyers, so your access stays yours.";
