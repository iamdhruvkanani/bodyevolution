import type { MetadataRoute } from "next";
import { getSiteUrl, legalRoutes, liveNavItems, menus } from "@/config/site";
import { features } from "@/config/features";
import { plans } from "@/content/plans";
import { reviewsOn } from "@/content/client-reviews";
import { posts } from "@/content/blog";
import { legalInfo } from "@/content/legal";
import { programs } from "@/content/programs";
import { alternatesFor } from "@/i18n/config";
import { loadSite } from "@/server/site";

/** The list Google reads: every public page, each with its Hindi and Gujarati address. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await loadSite();
  const base = getSiteUrl();
  const full = (path: string) => `${base}${path === "/" ? "" : path}`;
  const pages: { path: string; priority: number; lastModified?: string }[] = [
    ...liveNavItems.map((i) => ({ path: i.href as string, priority: i.href === "/" ? 1 : 0.7 })),
    ...(reviewsOn() ? [{ path: "/reviews", priority: 0.6 }] : []),
    ...(menus.hidden.includes("/workout-programs") ? [] : programs).map((p) => ({ path: `/workout-programs/${p.id}`, priority: 0.8 })),
    ...(menus.hidden.includes("/blog") ? [] : posts).map((p) => ({ path: `/blog/${p.slug}`, priority: 0.6, lastModified: p.date })),
    ...(features.dietPlans && !menus.hidden.includes("/diet-plans") ? plans.map((p) => ({ path: `/diet-plans/${p.id}`, priority: 0.8 })) : []),
    ...(legalInfo.status === "final" ? legalRoutes.map((l) => ({ path: l.href as string, priority: 0.2 })) : []),
  ];
  return pages.flatMap(({ path, ...rest }) => {
    const { languages } = alternatesFor(path);
    const alternates = { languages: Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, full(v)])) };
    return [path, languages.hi, languages.gu].filter((p, i, all) => all.indexOf(p) === i).map((p) => ({ url: full(p), changeFrequency: "weekly" as const, ...rest, alternates }));
  });
}
