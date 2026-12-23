import type { Metadata } from "next";
import { getSiteUrl, siteConfig } from "@/config/site";

/** The picture and details shown when a link is shared. `name` is a file made by src/app/share/[name]/route.tsx */
export const shareCard = (name: string, alt: string): NonNullable<Metadata["openGraph"]> => ({
  type: "website",
  siteName: siteConfig.name,
  locale: "en_IN",
  images: [{ url: `/share/${name}.jpg`, width: 1200, height: 630, alt, type: "image/jpeg" }],
});

const url = (path: string) => `${getSiteUrl()}${path === "/" ? "" : path}`;

export const organisationData = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${url("/")}#org`, name: siteConfig.name, url: url("/"), logo: url("/apple-icon.png"), ...(siteConfig.contactEmail && { email: siteConfig.contactEmail }), ...(Object.values(siteConfig.social).some(Boolean) && { sameAs: Object.values(siteConfig.social).filter(Boolean) }) },
    { "@type": "WebSite", "@id": `${url("/")}#site`, name: siteConfig.name, url: url("/"), publisher: { "@id": `${url("/")}#org` }, inLanguage: ["en-IN", "hi-IN", "gu-IN"] },
  ],
});

export const breadcrumbData = (items: [name: string, path: string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: url(path) })),
});

export const articleData = (p: { slug: string; title: string; intro: string; date: string }) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: p.title,
  description: p.intro,
  datePublished: p.date,
  image: url(`/share/blog-${p.slug}.jpg`),
  mainEntityOfPage: url(`/blog/${p.slug}`),
  author: { "@type": "Organization", name: siteConfig.name, url: url("/") },
  publisher: { "@type": "Organization", name: siteConfig.name, logo: { "@type": "ImageObject", url: url("/apple-icon.png") } },
});
