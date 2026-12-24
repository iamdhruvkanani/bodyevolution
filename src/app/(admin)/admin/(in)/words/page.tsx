/** @jsxImportSource react */
import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Head } from "@/components/admin/kit";
import { inputCls } from "@/components/admin/look";
import { PhraseRow, type Phrase } from "@/components/admin/Words";
import { phrases } from "@/i18n/phrases";
import { patternOf } from "@/i18n/translate";
import { app, site } from "@/i18n/words";
import { untranslated } from "@/server/content";
import { gate } from "@/server/gate";

export const metadata: Metadata = { title: "Words" };
const MOST = 40;

export default gate<{ searchParams: Promise<Record<string, string | string[] | undefined>> }>("site", async (_, { searchParams }) => {
  const raw = (await searchParams).q;
  const q = (typeof raw === "string" ? raw : "").trim().replace(/\s+/g, " ").slice(0, 2000);
  const known = new Map([...site, ...app].flat().map(([en, hi, gu]) => [en, { hi, gu }]));
  const phrase = (source: string, where?: string): Phrase => {
    const k = known.get(source);
    return { source, where, en: phrases.en[source] ?? source, hi: phrases.hi[source] ?? k?.hi ?? "", gu: phrases.gu[source] ?? k?.gu ?? "", edited: [phrases.en, phrases.hi, phrases.gu].some((p) => source in p) };
  };
  const mine = [...new Set([...Object.keys(phrases.en), ...Object.keys(phrases.hi), ...Object.keys(phrases.gu)])];
  const find = q.toLowerCase();
  const all = [...new Set([...mine, ...known.keys()])];
  const found = q ? all.filter((s) => { const p = phrase(s); return [s, p.en, p.hi, p.gu].some((t) => t.toLowerCase().includes(find) || t.toLowerCase().includes(patternOf(find))); }) : [];
  const exact = found.includes(patternOf(q)) || found.includes(q);
  const missing = q ? [] : await untranslated();
  return (
    <>
      <Head title="Words" sub="Change any small text on the website, such as a button or a label, in English, Hindi and Gujarati." />
      <form role="search" className="mb-8 flex gap-2"><input type="search" name="q" key={q} defaultValue={q} aria-label="Find words" placeholder="Type or paste words you see on the website" className={inputCls} /><button className="btn-brick !min-h-12">Find</button></form>
      {q ? (
        <>
          <p className="mb-4 flex flex-wrap items-center justify-between gap-3 text-muted">{found.length === 0 ? "That is not in the list. If those are the exact words on the page, you can change them here." : found.length > MOST ? `Showing ${MOST} of ${found.length}. Type more to narrow it down.` : `${found.length} found`}<Link href="/admin/words" className="font-semibold text-accent-text underline underline-offset-4">Clear</Link></p>
          <div className="grid gap-3">
            {found.slice(0, MOST).map((s) => <PhraseRow key={s} p={phrase(s)} open={found.length === 1} />)}
            {!exact && q.length > 1 && /[a-z]/i.test(q) && <PhraseRow key={`new${q}`} p={phrase(patternOf(q), "Not in the list: use the exact words from the page")} open={found.length === 0} />}
          </div>
        </>
      ) : (
        <div className="grid gap-10">
          {missing.length > 0 && <section><h2 className="mb-1 font-display text-xl font-extrabold tracking-tight md:text-2xl">Needs a translation</h2><p className="mb-4 text-muted">You wrote these in the admin. They show in English on the Hindi and Gujarati pages until you add the words.</p><div className="grid gap-3">{missing.slice(0, 60).map((m) => <PhraseRow key={m.text} p={phrase(patternOf(m.text), m.where)} />)}</div></section>}
          <section><h2 className="mb-4 font-display text-xl font-extrabold tracking-tight md:text-2xl">Changed by you</h2>{mine.length ? <div className="grid gap-3">{mine.slice(0, 100).map((s) => <PhraseRow key={s} p={phrase(s)} />)}</div> : <Empty>Nothing yet. Search above to change your first one.</Empty>}</section>
        </div>
      )}
    </>
  );
});
