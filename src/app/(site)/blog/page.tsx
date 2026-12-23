import type { Metadata } from "next";
import { PostRow } from "@/components/blog/PostRow";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { ArrowRight } from "@/components/ui/Icons";
import { PageHero } from "@/components/ui/PageHero";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { posts } from "@/content/blog";
import { whispers } from "@/content/quotes";
import Link from "@/i18n/Link";
import { alternatesFor } from "@/i18n/config";

export const metadata: Metadata = {
  title: "Blog",
  description: "Short, practical articles on Indian food, protein, macros and training at home.",
  alternates: alternatesFor("/blog"),
};

/** All articles: the newest large, the rest in a list. Articles: src/content/blog.ts */
export default function BlogPage() {
  const [first, ...rest] = posts;
  return (
    <>
      <PageHero crumb="Blog" title="Eat well. Train well." intro="Short reads you can use today." />
      <div className="relative overflow-x-clip pb-28 md:pb-44">
      <VerseGhost verse={whispers.plans.sa} className="bottom-3 left-0 md:left-auto md:right-0" size="clamp(3rem, 6.4vw, 6rem)" />
      <div className="container-page relative">
        <Link href={`/blog/${first.slug}`} className="group relative -mt-12 flex min-h-[26rem] flex-col justify-end overflow-clip rounded-2xl bg-[#071c37] text-white md:-mt-20 md:min-h-[34rem]">
          <ParallaxPhoto src={first.photo} position={first.photoPosition} distance={48} preload sizes="(min-width: 1280px) 76rem, 100vw" imageClassName="transition-transform duration-700 group-hover:scale-[1.03]" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071c37] via-[#071c37]/55 via-45% to-transparent" />
          <span className="relative flex items-end justify-between gap-8 p-6 md:p-12">
            <span className="max-w-2xl">
              <span className="block font-semibold text-white/85">{first.topic}, {first.minutes} minute read</span>
              <span className="mt-2 block text-balance font-display text-3xl font-extrabold leading-[1.06] tracking-tight md:text-6xl">{first.title}</span>
              <span className="mt-3 block max-w-lg leading-relaxed text-white/85 md:text-lg">{first.intro}</span>
            </span>
            <span aria-hidden="true" className="hidden size-14 shrink-0 place-items-center rounded-[3px] bg-accent transition-transform duration-300 group-hover:translate-x-1 md:grid"><ArrowRight /></span>
          </span>
        </Link>
        <ul className="mt-6 md:mt-10">{rest.map((p, i) => <PostRow key={p.slug} post={p} i={i} />)}</ul>
      </div>
      </div>
      <ConsultCta title="Want it done for you?" intro="Talk to your coach, and get a plan built around your kitchen and your week." />
    </>
  );
}
