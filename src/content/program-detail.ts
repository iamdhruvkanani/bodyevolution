/**
 * PROGRAM DETAIL PAGE: the shared wording for /workout-programs/<program>.
 * Each program's own facts (weeks, days, equipment, week layout, price) live in
 * src/content/programs.ts. This file holds what is common to every program of a level.
 *
 * SAMPLE CONTENT for design review. Describe only what your programs really do,
 * and make no promises about results. A lawyer / qualified trainer should check
 * the "check first" wording before launch.
 */
import { live } from "@/lib/live";
import type { Level } from "@/content/programs";

export const levelDetails: Record<Level, { phases: { name: string; body: string }[]; goodFor: string[] }> = live("levelDetails", {
  beginner: {
    phases: [
      { name: "Learn the moves", body: "Simple movements at an easy effort. Good form comes first, speed and weight later." },
      { name: "Build the habit", body: "Sessions grow a little longer and the routine starts to feel automatic." },
      { name: "Step up", body: "Gentle progression, so you finish stronger than you started." },
    ],
    goodFor: ["You are new to training, or coming back after a long break", "You want a clear plan instead of guessing", "You like follow-along videos you can pause and repeat"],
  },
  intermediate: {
    phases: [
      { name: "Base", body: "Re-learn the main lifts and movements with clean form and steady volume." },
      { name: "Progress", body: "Weights and reps climb week by week, with the next target always clear." },
      { name: "Push", body: "Harder weeks that test what you have built, then a sensible finish." },
    ],
    goodFor: ["You have trained for a few months and want structure", "You want steady, measurable progress", "You can commit to the days shown each week"],
  },
  advanced: {
    phases: [
      { name: "Prime", body: "Dial in technique and recovery before the work gets heavy." },
      { name: "Overload", body: "Higher volume and intensity, planned so you can recover and keep going." },
      { name: "Peak", body: "Your hardest block, then a deload so you finish fresh." },
    ],
    goodFor: ["You have trained consistently for a year or more", "You are comfortable with heavy or technical work", "You want a demanding plan that still has a clear order"],
  },
});

/** "Check first if" list for exercise programs */
export const workoutCheckFirst = live("workoutCheckFirst", [
  "You have an injury or a joint or back problem",
  "You have heart, blood-pressure or breathing problems",
  "You are pregnant or recently gave birth",
  "You are under 18, or have not exercised for years",
]);

export const programCaution = "Exercise carries some risk. Stop if something hurts, and check with your doctor first if you have any health concern.";
