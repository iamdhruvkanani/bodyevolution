import type { Metadata } from "next";
import "@/app/dashboard.css";
import { DashShell } from "@/components/dashboard/DashShell";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Dashboard" }, robots: { index: false, follow: false } };

/** The signed-in client area. Preview with sample data until accounts exist. */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return <DashShell>{children}</DashShell>;
}
