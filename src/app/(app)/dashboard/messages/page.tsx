import type { Metadata } from "next";
import { MessagesView } from "@/components/dashboard/MessagesView";

export const metadata: Metadata = { title: "Messages" };
export default function Page() {
  return <MessagesView />;
}
