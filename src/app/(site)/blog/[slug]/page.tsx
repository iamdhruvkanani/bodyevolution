import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Article, postDate } from "@/components/blog/Article";
import { PostRow } from "@/components/blog/PostRow";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { JsonLd } from "@/components/JsonLd";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { RiseText } from "@/components/motion/RiseText";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { postBySlug, posts } from "@/content/blog";
import { alternatesFor } from "@/i18n/config";
import { articleData, breadcrumbData, shareCard } from "@/lib/seo";
import "@/components/home/hero.css";
import { loadSite } from "@/server/site";

type Params = { params: Promise<{ slug: string }> };
const later = { ["--d" as string]: "0.25s" } as CSSProperties;

export async function generateStaticParams() {
  await loadSite();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await loadSite();
  const p = postBySlug((await params).slug);
  if (!p) return { title: "Article" };
  return { title: p.title, description: p.intro, alternates: alternatesFor(`/blog/${p.slug}`), openGraph: { ...shareCard(`blog-${p.slug}`, p.title), type: "article", publishedTime: p.date } };
}

/** One article. Words: src/content/blog.ts */
export default async function PostPage({ params }: Params) {
  const p = postBySlug((await params).slug);
  if (!p) notFound();
  const more = [...posts.filter((x) => x !== p && x.topic === p.topic), ...posts.filter((x) => x !== p && x.topic !== p.topic)].slice(0, 2);
  return (
    <>
      <JsonLd data={articleData(p)} />
      <JsonLd data={breadcrumbData([["Home", "/"], ["Blog", "/blog"], [p.title, `/blog/${p.slug}`]])} />
      <section className="relative overflow-clip bg-[#071c37] text-white">
        <div className="absolute inset-y-0 right-0 w-full lg:w-[60%]">
          <ParallaxPhoto by="hero" preload src={p.photo} distance={72} position={p.photoPosition} sizes="(min-width: 1024px) 60vw, 100vw" />
          <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,#071c37_4%,rgb(7_28_55/0.72)_45%,rgb(7_28_55/0.25))] lg:bg-[linear-gradient(90deg,#071c37_1%,rgb(7_28_55/0.5)_35%,rgb(7_28_55/0.1)_75%)]" />
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#071c37] to-transparent" />
        <div className="container-page relative flex min-h-[28rem] flex-col pb-12 pt-8 md:min-h-[36rem] md:pb-20 md:pt-10">
          <Breadcrumb onDark items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: p.title }]} />
          <div className="mt-auto max-w-3xl pt-16">
            <p className="font-semibold text-white/85">{p.topic}, {p.minutes} minute read</p>
            <h1 className="hero-rise mt-2 text-balance font-display text-4xl font-extrabold leading-[1.04] tracking-tight md:text-6xl lg:text-7xl"><RiseText text={p.title} /></h1>
            <p className="hero-in mt-4 max-w-xl text-lg leading-relaxed text-white/85" style={later}>{p.intro}</p>
          </div>
        </div>
      </section>

      <article className="container-page py-12 md:py-20">
        <div className="mx-auto max-w-[44rem]">
          <Article post={p} />
          <div className="mt-12 border-t border-line pt-5 text-muted">
            <p>Body Evolution, {postDate(p.date)}</p>
            {p.reviewedBy && <p>Checked by {p.reviewedBy}</p>}
            <p>General guidance, not medical advice.</p>
          </div>
        </div>
      </article>

      <section className="bg-surface py-16 md:py-24">
        <div className="container-page">
          <h2 data-reveal="words" className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl"><RiseText text="Read next" /></h2>
          <ul className="mt-4">{more.map((m, i) => <PostRow key={m.slug} post={m} i={i} />)}</ul>
        </div>
      </section>
      <ConsultCta verse="post.cta" title="Want it done for you?" intro="Talk to your coach, and get a plan built around your kitchen and your week." />
    </>
  );
}
