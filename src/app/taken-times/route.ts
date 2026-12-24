import { connection } from "next/server";
import { features } from "@/config/features";
import { takenSlots } from "@/server/business";
import { loadSiteNow } from "@/server/site";

/** Call times that are gone, so the booking form can leave them out. Times only, never who has them. */
export async function GET() {
  await connection();
  await loadSiteNow();
  const times = features.takeBookings ? await takenSlots().catch(() => []) : [];
  return Response.json({ times }, { headers: { "Cache-Control": "no-store" } });
}
