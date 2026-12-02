/**
 * TRANSFORMATIONS: edit this file to change the client stories on the Home page.
 *
 * SAMPLE CONTENT for design review only. These are INVENTED stories. Names,
 * numbers and quotes are placeholders, NOT real clients. Real stories must come
 * from real clients who have given written permission, and should not make
 * medical claims. Remove `sample: true` from a story once it is real (the
 * "Sample" tag on the photo goes away).
 *
 * Photos: put the files in /public/images and set  before: "/images/a-before.jpg"
 * and  after: "/images/a-after.jpg"  (same framing for both works best).
 */
import type { GoalId } from "@/content/plans";

export type Story = {
  id: string;
  name: string;
  age: number;
  city: string;
  goal: GoalId;
  /** The big number, e.g. "−12 kg" */
  value: string;
  /** Under the big number, e.g. "in 16 weeks" */
  note: string;
  stats: [string, string][];
  quote: string;
  /** What they followed; `href` is a section on the Home page */
  followed: { label: string; href: "#plans" | "#programs" | "#membership" }[];
  before?: string;
  after?: string;
  sample?: boolean;
};

export const stories: Story[] = [
  {
    id: "aarav",
    name: "Aarav S.",
    age: 29,
    city: "Mumbai",
    goal: "fat-loss",
    value: "−12 kg",
    note: "in 16 weeks",
    stats: [["Weight", "−12 kg"], ["Waist", "−9 cm"], ["Duration", "16 weeks"]],
    quote: "I stopped chasing crash diets. The plan just fit around my work, and the weekly check-ins kept me honest.",
    followed: [{ label: "12-Week Fat Loss", href: "#plans" }, { label: "Home Starter", href: "#programs" }],
    sample: true,
  },
  {
    id: "neha",
    name: "Neha K.",
    age: 31,
    city: "Pune",
    goal: "pcos",
    value: "−9 kg",
    note: "in 12 weeks",
    stats: [["Weight", "−9 kg"], ["Energy", "Much higher"], ["Duration", "12 weeks"]],
    quote: "Food I already cook, just organised properly. It finally felt practical, not like another strict diet.",
    followed: [{ label: "PCOS Reset", href: "#plans" }, { label: "Dumbbell at Home", href: "#programs" }],
    sample: true,
  },
  {
    id: "rohit",
    name: "Rohit M.",
    age: 26,
    city: "Delhi",
    goal: "muscle-gain",
    value: "+5 kg",
    note: "lean mass in 12 weeks",
    stats: [["Lean mass", "+5 kg"], ["Chest", "+4 cm"], ["Duration", "12 weeks"]],
    quote: "Clear sessions, clear meals. I always knew what to do next, so I never skipped a week.",
    followed: [{ label: "8-Week Lean Muscle", href: "#plans" }, { label: "Strength Builder", href: "#programs" }],
    sample: true,
  },
  {
    id: "meera",
    name: "Meera P.",
    age: 45,
    city: "Bengaluru",
    goal: "diabetes",
    value: "−7 kg",
    note: "in 14 weeks",
    stats: [["Weight", "−7 kg"], ["Waist", "−8 cm"], ["Duration", "14 weeks"]],
    quote: "I felt lighter and had more energy for my day. The portions and timing guide made it easy to keep going.",
    followed: [{ label: "Diabetes-Friendly Balance", href: "#plans" }],
    sample: true,
  },
  {
    id: "karan",
    name: "Karan T.",
    age: 34,
    city: "Ahmedabad",
    goal: "fat-loss",
    value: "−15 kg",
    note: "in 24 weeks",
    stats: [["Weight", "−15 kg"], ["Waist", "−12 cm"], ["Duration", "24 weeks"]],
    quote: "Slow and steady. Six months later I am stronger than I was in college, and the habits stuck.",
    followed: [{ label: "Membership", href: "#membership" }],
    sample: true,
  },
  {
    id: "simran",
    name: "Simran B.",
    age: 27,
    city: "Chandigarh",
    goal: "muscle-gain",
    value: "+3.5 kg",
    note: "lean mass, vegetarian",
    stats: [["Lean mass", "+3.5 kg"], ["Diet", "Vegetarian"], ["Duration", "10 weeks"]],
    quote: "I was told you cannot build muscle as a vegetarian. The protein guide proved otherwise.",
    followed: [{ label: "Vegetarian Muscle Builder", href: "#plans" }, { label: "Gym Foundations", href: "#programs" }],
    sample: true,
  },
];

export const transformationsNote =
  "Every story is shared with the client's permission. Results vary from person to person. Plans are coaching guidance, not medical advice.";
