import type { Metadata } from "next";
import { ReferView } from "@/components/dashboard/ReferView";

export const metadata: Metadata = { title: "Refer a friend" };
export default function Page() {
  return <ReferView />;
}
