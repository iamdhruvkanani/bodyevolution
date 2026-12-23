import type { MetadataRoute } from "next";
import { getSiteUrl, legalRoutes, liveNavItems } from "@/config/site";
import { posts } from "@/content/blog";
import { legalStatus } from "@/content/legal";
import { programs } from "@/content/programs";
import { alternatesFor } from "@/i18n/config";

/** The list Google reads: every public page, each with its Hindi and Gujarati address. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const full = (path: string) => `${base}${path === "/" ? "" : path}`;
  const pages: { path: string; priority: number; lastModified?: string }[] = [
    ...liveNavItems.map((i) => ({ path: i.href as string, priority: i.href === "/" ? 1 : 0.7 })),
    ...programs.map((p) => ({ path: `/workout-programs/${p.id}`, priority: 0.8 })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, priority: 0.6, lastModified: p.date })),
    ...(legalStatus === "final" ? legalRoutes.map((l) => ({ path: l.href as string, priority: 0.2 })) : []),
  ];
  return pages.flatMap(({ path, ...rest }) => {
    const { languages } = alternatesFor(path);
    const alternates = { languages: Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, full(v)])) };
    return [path, languages.hi, languages.gu].filter((p, i, all) => all.indexOf(p) === i).map((p) => ({ url: full(p), changeFrequency: "weekly" as const, ...rest, alternates }));
  });
}
