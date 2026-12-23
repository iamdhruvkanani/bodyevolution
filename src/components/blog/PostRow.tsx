import type { CSSProperties } from "react";
import Link from "@/i18n/Link";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { ArrowRight } from "@/components/ui/Icons";
import type { Post } from "@/content/blog";

/** One article in a list: photo, title and a line about it */
export function PostRow({ post, i = 0 }: { post: Post; i?: number }) {
  return (
    <li data-reveal="up" style={{ ["--i" as string]: i } as CSSProperties}>
      <Link href={`/blog/${post.slug}`} className="group grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-5 border-b border-line py-6 md:grid-cols-[15rem_minmax(0,1fr)_auto] md:gap-10 md:py-8">
        <span className="relative aspect-square overflow-clip rounded-2xl bg-panel md:aspect-[4/3]"><ParallaxPhoto src={post.photo} position={post.photoPosition} distance={18} sizes="(min-width: 768px) 15rem, 6.5rem" imageClassName="transition-transform duration-700 group-hover:scale-105" /></span>
        <span>
          <span className="block text-sm font-semibold text-accent-text">{post.topic}, {post.minutes} minute read</span>
          <span className="mt-1.5 block text-balance font-display text-xl font-extrabold leading-tight tracking-tight transition-colors group-hover:text-accent-text md:text-3xl">{post.title}</span>
          <span className="mt-2 hidden max-w-xl leading-relaxed text-muted md:block">{post.intro}</span>
        </span>
        <ArrowRight width={24} height={24} className="hidden text-accent transition-transform group-hover:translate-x-2 md:block" />
      </Link>
    </li>
  );
}
