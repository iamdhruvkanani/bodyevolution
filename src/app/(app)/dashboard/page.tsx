import type { Metadata } from "next";
import { DashHome } from "@/components/dashboard/DashHome";

export const metadata: Metadata = { title: "Home" };

export default function DashboardHomePage() {
  return <DashHome />;
}
