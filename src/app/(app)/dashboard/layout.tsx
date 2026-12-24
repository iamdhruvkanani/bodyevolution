import type { Metadata } from "next";
import "@/app/dashboard.css";
import { DashShell } from "@/components/dashboard/DashShell";

/** Every page is made once and kept. A page with a new address, such as a new article, is made on its first visit and then kept too. */
export const ensureStatic = "navigation";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Dashboard" }, robots: { index: false, follow: false } };

/** The signed-in client area. Preview with sample data until accounts exist. */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return <DashShell>{children}</DashShell>;
}
