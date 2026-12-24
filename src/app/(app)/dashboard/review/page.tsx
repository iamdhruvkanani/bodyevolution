import type { Metadata } from "next";
import { ReviewView } from "@/components/dashboard/ReviewView";

export const metadata: Metadata = { title: "Your review" };
export default function Page() {
  return <ReviewView />;
}
