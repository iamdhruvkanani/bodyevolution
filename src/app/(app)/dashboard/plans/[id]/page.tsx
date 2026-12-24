import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlanViewer } from "@/components/dashboard/PlansViews";
import { plans } from "@/content/plans";
import { loadSite } from "@/server/site";

export async function generateStaticParams() {
  await loadSite();
  return plans.map((p) => ({ id: p.id }));
}
export async function generateMetadata({ params }: PageProps<"/dashboard/plans/[id]">): Promise<Metadata> {
  await loadSite();
  const { id } = await params;
  return { title: plans.find((p) => p.id === id)?.name ?? "Plan" };
}
export default async function PlanPage({ params }: PageProps<"/dashboard/plans/[id]">) {
  const { id } = await params;
  const plan = plans.find((p) => p.id === id);
  if (!plan) notFound();
  return <PlanViewer plan={plan} />;
}
