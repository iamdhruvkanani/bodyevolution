/**
 * CLIENT RESULTS: the before and after photos on the Home page and /transformations.
 *
 * Every entry is an EMPTY SLOT until you add a real client. Use only real
 * clients who agreed in writing, never stock photos (see docs/IMAGE-CREDITS.md).
 *
 * To fill a slot:
 *  1. Put both photos in /public/images/clients (same pose, light and distance).
 *  2. Set  before: "/images/clients/a-before.jpg"  and  after: "/images/clients/a-after.jpg"
 *  3. Add the name (first name is fine) and what happened, e.g. "Lost 9 kg in 5 months".
 * To add more slots copy an entry. The Home page shows the first three.
 */
import { live } from "@/lib/live";
export type ClientResult = {
  id: string;
  before?: string;
  after?: string;
  name?: string;
  result?: string;
  quote?: string;
};

export const clientResults: ClientResult[] = live("clientResults", [{ id: "1" }, { id: "2" }, { id: "3" }, { id: "4" }, { id: "5" }, { id: "6" }]);

export const resultsNote = "Shared with each client's written permission. Results vary from person to person.";
