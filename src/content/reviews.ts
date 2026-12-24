/**
 * REVIEWS: edit this file to change the reviews on the Home page.
 *
 * SAMPLE CONTENT for design review only. These are INVENTED reviews by invented
 * people. Real reviews must come from real buyers who agreed to be quoted.
 * Remove `sample: true` from a review once it is real (the "Sample" tag goes away).
 *
 * The average, the star count and the 5-to-1 bars are WORKED OUT from this list,
 * so they always match the reviews shown. Do not type an average by hand.
 * Keep a few honest 4-star (or lower) reviews: a page of only 5 stars looks fake.
 */
import { live } from "@/lib/live";
export type Review = {
  id: string;
  name: string;
  city: string;
  /** 1 to 5 */
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** What they bought */
  product: string;
  /** Shown as written, e.g. "Oct 2026" */
  date: string;
  sample?: boolean;
};

export const reviews: Review[] = live("reviews", [
  {
    id: "r1",
    name: "Aarav S.",
    city: "Mumbai",
    rating: 5,
    text: "Clear plans and videos I could follow after work. The weekly check-ins kept me honest, and I never had to guess what to do next.",
    product: "12-Week Fat Loss",
    date: "Nov 2026",
    sample: true,
  },
  {
    id: "r2",
    name: "Neha K.",
    city: "Pune",
    rating: 5,
    text: "The PCOS plan finally felt practical. Food I already cook, just organised properly.",
    product: "PCOS Reset",
    date: "Oct 2026",
    sample: true,
  },
  {
    id: "r3",
    name: "Rohit M.",
    city: "Delhi",
    rating: 5,
    text: "Booking a call took a minute and the notes afterwards were really useful. I left with an actual plan.",
    product: "1:1 consultation",
    date: "Nov 2026",
    sample: true,
  },
  {
    id: "r4",
    name: "Meera P.",
    city: "Bengaluru",
    rating: 4,
    text: "Great meal plan and easy to follow. I would love a few more recipe swaps for travel weeks, but overall very happy.",
    product: "Diabetes-Friendly Balance",
    date: "Oct 2026",
    sample: true,
  },
  {
    id: "r5",
    name: "Karan T.",
    city: "Ahmedabad",
    rating: 5,
    text: "Membership is worth it. New workouts every month kept me from getting bored, and the progress charts are motivating.",
    product: "Quarterly membership",
    date: "Dec 2026",
    sample: true,
  },
  {
    id: "r6",
    name: "Simran B.",
    city: "Chandigarh",
    rating: 4,
    text: "Good vegetarian protein guide. The videos load fast on my phone even on slow data, which matters to me.",
    product: "Vegetarian Muscle Builder",
    date: "Sep 2026",
    sample: true,
  },
]);

export const reviewStats = () => {
  const count = reviews.length;
  const average = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  const bars = ([5, 4, 3, 2, 1] as const).map((stars) => {
    const n = reviews.filter((r) => r.rating === stars).length;
    return { stars, n, pct: count ? Math.round((n / count) * 100) : 0 };
  });
  return { count, average, bars, sample: reviews.some((r) => r.sample) };
};

/** Shown under the summary. Only keep this line if it is TRUE of how you collect reviews. */
export const reviewsNote = "Reviews come from people who bought a plan, program or session.";
