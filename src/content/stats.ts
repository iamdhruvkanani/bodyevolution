/**
 * STATS BAND: the strip of numbers under the first verse.
 *
 * Most numbers are WORKED OUT from the site's own data so they cannot be wrong:
 *   diet plans       = how many plans are in src/content/plans.ts
 *   workout programs = how many are in src/content/programs.ts
 *   average rating   = from src/content/reviews.ts
 * The only number typed by hand is the client count below. It is a SAMPLE:
 * replace it with the true figure (or delete the item) before launch, and set
 * `sample` to false. Never show a number you cannot back up.
 */
import { live } from "@/lib/live";
export const manualStats = live("manualStats", {
  clients: {
    label: "Clients guided",
    value: 1000,
    suffix: "+",
    /** true = shows a "Sample figure" note under the band */
    sample: true,
  },
});
