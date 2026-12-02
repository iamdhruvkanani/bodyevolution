import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Bricks } from "@/components/ui/Bricks";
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

  return (
    <section className="container-page grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <Bricks className="mx-auto mb-6" />
        <p className="eyebrow">Being designed</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-6xl">{route.label}</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">This page is on the build plan and will appear here soon.</p>
        <Link href="/" className="btn btn-primary mt-8">Back to Home</Link>
      </div>
    </section>
  );
}
