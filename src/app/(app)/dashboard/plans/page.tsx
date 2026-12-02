import type { Metadata } from "next";
import { PlansList } from "@/components/dashboard/PlansViews";

export const metadata: Metadata = { title: "My plans" };
export default function PlansPage() {
  return <PlansList />;
}
