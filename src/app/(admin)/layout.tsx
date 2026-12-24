import type { Metadata } from "next";
import "@/app/dashboard.css";
import "@/app/admin.css";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: LayoutProps<"/">) {
  return children;
}
