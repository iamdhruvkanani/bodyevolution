import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bricks } from "@/components/ui/Bricks";
import { plans } from "@/content/plans";

export function generateStaticParams() {
  return plans.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/diet-plans/[id]">): Promise<Metadata> {
  const { id } = await params;
  const plan = plans.find((p) => p.id === id);
  return { title: plan?.name ?? "Diet plan", robots: { index: false, follow: false } };
}

/** Stand-in until the plan detail page is designed. */
export default async function PlanDetailPlaceholder({ params }: PageProps<"/diet-plans/[id]">) {
  const { id } = await params;
  const plan = plans.find((p) => p.id === id);
  if (!plan) notFound();
  return (
    <section className="container-page grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <Bricks className="mx-auto mb-6" />
        <p className="eyebrow">Plan page being designed</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-6xl">{plan.name}</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">The full page for this plan, with its week-by-week meals and checkout, is next on the build plan.</p>
        <Link href="/diet-plans" className="btn-brick mt-8">Back to all plans</Link>
      </div>
    </section>
  );
}
