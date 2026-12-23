import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SoonPage } from "@/components/ui/SoonPage";
import { placeholderRoutes } from "@/config/site";

/**
 * Stand-in for pages that are planned but not designed yet, so every header
 * link lands somewhere sensible. A real folder such as src/app/blog/ takes
 * priority over this file automatically; set `live: true` in site.ts then.
 * Unknown slugs fall through to notFound().
 */

export function generateStaticParams() {
  return placeholderRoutes.map((r) => ({ slug: r.href.slice(1) }));
}

function findRoute(slug: string) {
  return placeholderRoutes.find((r) => r.href === `/${slug}`);
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const route = findRoute(slug);
  return { title: route?.label ?? "Coming soon", robots: { index: false, follow: false } };
}

export default async function PlaceholderPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const route = findRoute(slug);
  if (!route) notFound();

  return <SoonPage crumb={route.label} title={`${route.label}, coming soon.`} intro="We are still working on this page. Here is what is ready." />;
}
