/** @jsxImportSource react */
import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { can, need, roles, type Area } from "@/server/auth";
import { allBookings, allThreads } from "@/server/business";
import { allReviews } from "@/server/reviews";

async function In({ children }: { children: ReactNode }) {
  const me = await need();
  const areas = (["business", "money", "site", "settings"] as Area[]).filter((a) => can(me, a));
  const [bookings, threads, reviews] = areas.includes("business") ? await Promise.all([allBookings(), allThreads(), allReviews()]) : [[], [], []];
  return <AdminShell me={{ name: me.name, role: roles[me.role].label }} areas={areas} counts={{ bookings: bookings.filter((b) => b.state === "waiting").length, messages: threads.filter((t) => t.unread).length, reviews: reviews.filter((r) => r.state === "new").length }}>{children}</AdminShell>;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <Suspense fallback={<div className="min-h-dvh bg-surface" />}><In>{children}</In></Suspense>;
}
