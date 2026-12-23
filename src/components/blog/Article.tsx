import Link from "@/i18n/Link";
import { ArrowRight, Info } from "@/components/ui/Icons";
import type { Block, Post } from "@/content/blog";

export const postDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Part({ b }: { b: Block }) {
  if ("h" in b) return <h2 data-reveal="up" className="pt-6 font-display text-2xl font-extrabold leading-tight tracking-tight md:pt-8 md:text-[2rem]">{b.h}</h2>;
  if ("p" in b) return <p>{b.p}</p>;
  if ("list" in b) return <ul className="space-y-3">{b.list.map((t, i) => <li key={t} data-reveal="up" style={{ ["--i" as string]: i }} className="flex gap-4"><i aria-hidden="true" className="mt-[0.7em] h-2 w-4 shrink-0 rounded-[2px] bg-accent" /><span>{t}</span></li>)}</ul>;
  if ("table" in b)
    return (
      <table data-reveal="up" className="w-full border-y border-line text-left">
        <caption className="caption-bottom pt-3 text-left text-base text-muted">{b.caption}</caption>
        <tbody className="divide-y divide-line">{b.table.map(([k, v]) => <tr key={k}><th scope="row" className="py-3.5 pr-4 font-normal">{k}</th><td className="py-3.5 text-right font-display text-xl font-extrabold tabular-nums">{v}</td></tr>)}</tbody>
      </table>
    );
  if ("note" in b) return <p data-reveal="up" className="flex gap-4 border-l-2 border-accent bg-surface p-5 md:p-6"><Info className="mt-1 shrink-0 text-accent" /><span>{b.note}</span></p>;
  return <p className="pt-2"><Link href={b.link} className="btn-brick !min-h-14 sm:!px-8">{b.label} <ArrowRight width={16} height={16} /></Link></p>;
}

/** The body of one article */
export const Article = ({ post }: { post: Post }) => <div className="space-y-6 text-lg leading-[1.75] md:text-xl md:leading-[1.7]">{post.blocks.map((b, i) => <Part key={i} b={b} />)}</div>;
