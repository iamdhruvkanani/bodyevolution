import type { Metadata } from "next";
import Link from "@/i18n/Link";
import { CookieChoice } from "@/components/analytics/Consent";
import { EnglishNote } from "@/components/ui/EnglishNote";
import { ArrowRight, ChevronDown, Info } from "@/components/ui/Icons";
import { PageHero } from "@/components/ui/PageHero";
import { legalDocs, legalInfo, pieces, type LegalDoc } from "@/content/legal";
import type { VersePlace } from "@/content/verses";
import { alternatesFor } from "@/i18n/config";

export const legalMetadata = (doc: LegalDoc): Metadata => ({
  title: doc.name,
  description: doc.description,
  alternates: alternatesFor(doc.href),
  // Google lists them once they are final (see src/content/legal.ts)
  robots: legalInfo.status === "draft" ? { index: false, follow: true } : undefined,
});

/** A line of policy text. Empty settings show as a marked gap. */
const Line = ({ text }: { text: string }) =>
  pieces(text).map((p, i) => (p.gap ? <mark key={i} className="rounded-[2px] bg-[#f0a23a]/30 px-1.5 py-0.5 font-semibold text-foreground">{p.text}</mark> : <span key={i}>{p.text}</span>));

/** One policy: the short version first, then numbered sections with a list of contents beside them. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  const contents = (
    <ol className="space-y-0.5">
      {doc.sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="block py-1.5 text-[0.95rem] leading-snug text-muted transition-colors hover:text-accent-text">{s.title}</a></li>)}
    </ol>
  );
  return (
    <>
      <PageHero crumb={doc.name} title={doc.title} intro={legalInfo.updated ? `Last updated ${legalInfo.updated}.` : doc.description} verse={doc.href.slice(1) as VersePlace} />
      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-10 py-10 md:py-16 lg:grid-cols-[15rem_minmax(0,44rem)] lg:gap-20">
        <nav aria-label="On this page" className="lg:order-1">
          <div className="sticky top-28 hidden lg:block"><p className="mb-3 font-display font-extrabold">On this page</p>{contents}</div>
          <details className="group border-y border-line lg:hidden">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-display font-extrabold">On this page <ChevronDown className="text-accent transition-transform group-open:rotate-180" /></summary>
            <div className="pb-5">{contents}</div>
          </details>
        </nav>

        <article className="lg:order-2">
          <EnglishNote kind="legal" />
          {legalInfo.status === "draft" && (
            <p className="mb-8 flex gap-3 rounded-2xl border border-[#f0a23a] bg-[#f0a23a]/10 p-5 leading-relaxed">
              <Info className="mt-0.5 shrink-0" /><span><strong>Draft, not in force yet.</strong> The marked parts still need to be filled in, and a lawyer needs to read this page.</span>
            </p>
          )}
          <section aria-labelledby="short-h" className="rounded-2xl bg-panel p-6 text-white md:p-8">
            <h2 id="short-h" className="font-display text-2xl font-extrabold tracking-tight">In short</h2>
            <ul data-reveal="play" className="mt-5 space-y-3.5">
              {doc.short.map((t, i) => <li key={t} className="flex gap-3.5 text-lg leading-snug"><i aria-hidden="true" className="mo-pop mt-1.5 h-3 w-5 shrink-0 rounded-[2px] bg-accent" style={{ ["--i" as string]: i }} /><span>{t}</span></li>)}
            </ul>
          </section>

          {doc.sections.map((s) => (
            <section key={s.id} id={s.id} data-reveal="up" className="mt-12 scroll-mt-28">
              <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">{s.title}</h2>
              {s.body?.map((p) => <p key={p} className="mt-3.5 text-[1.05rem] leading-relaxed text-foreground/85"><Line text={p} /></p>)}
              {s.list && s.list.length > 0 && <ul className="mt-4 list-disc space-y-2.5 pl-5 text-[1.05rem] leading-relaxed text-foreground/85 marker:text-accent">{s.list.map((l) => <li key={l}><Line text={l} /></li>)}</ul>}
              {s.id === "cookies" && <CookieChoice />}
            </section>
          ))}

          <nav aria-label="Other policies" className="mt-16 border-t border-line">
            {legalDocs.filter((d) => d.href !== doc.href).map((d) => (
              <Link key={d.href} href={d.href} className="group flex min-h-16 items-center justify-between border-b border-line font-display text-xl font-extrabold transition-colors hover:text-accent-text">{d.name}<ArrowRight className="text-accent transition-transform group-hover:translate-x-1" /></Link>
            ))}
          </nav>
        </article>
      </div>
    </>
  );
}
