import type { Metadata } from "next";
import { ProgramsList } from "@/components/dashboard/ProgramsList";

export const metadata: Metadata = { title: "My programs" };
export default function ProgramsPage() {
  return <ProgramsList />;
}
