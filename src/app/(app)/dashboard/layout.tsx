import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import "@/app/dashboard.css";
import { MineProvider } from "@/client/Mine";
import { DashShell } from "@/components/dashboard/DashShell";
import { SavedLang } from "@/components/LangMemory";
import { features } from "@/config/features";
import { getAccount, isLooking } from "@/server/clients";
import { mineOf } from "@/server/mine";
import { loadSite } from "@/server/site";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | Dashboard" }, robots: { index: false, follow: false } };

/** The client area. Only for someone signed in, or looking around with the sample client. */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return <Suspense fallback={<Waiting />}><Gate>{children}</Gate></Suspense>;
}

async function Gate({ children }: { children: ReactNode }) {
  await loadSite();
  const account = await getAccount();
  const mine = account ? await mineOf(account) : null;
  if (!mine && !(await isLooking())) redirect("/login");
  // The language goes inside the part that arrives late: both must start in English and change together
  return <SavedLang><MineProvider start={mine}><DashShell signUp={features.signUp}>{children}</DashShell></MineProvider></SavedLang>;
}

const Waiting = () => (
  <div aria-hidden="true" className="min-h-dvh bg-surface lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]"><div className="hidden bg-[#071c37] lg:block" /></div>
);
