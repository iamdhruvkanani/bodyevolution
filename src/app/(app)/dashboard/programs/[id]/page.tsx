import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/dashboard/ui";
import { ProgramPlayer } from "@/components/dashboard/ProgramPlayer";
import { programs } from "@/content/programs";
import { loadSite } from "@/server/site";

export async function generateStaticParams() {
  await loadSite();
  return programs.map((p) => ({ id: p.id }));
}
export async function generateMetadata({ params }: PageProps<"/dashboard/programs/[id]">): Promise<Metadata> {
  await loadSite();
  const { id } = await params;
  return { title: programs.find((p) => p.id === id)?.name ?? "Program" };
}
export default async function ProgramPage({ params }: PageProps<"/dashboard/programs/[id]">) {
  const { id } = await params;
  const program = programs.find((p) => p.id === id);
  if (!program) notFound();
  return <Suspense fallback={<Skeleton />}><ProgramPlayer program={program} /></Suspense>;
}
