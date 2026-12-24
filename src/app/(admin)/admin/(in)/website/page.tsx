/** @jsxImportSource react */
import type { Metadata } from "next";
import Link from "next/link";
import { screens } from "@/admin/screens";
import { when } from "@/admin/when";
import { Head, Tag } from "@/components/admin/kit";
import { order } from "@/components/admin/look";
import { ArrowRight } from "@/components/ui/Icons";
import { features } from "@/config/features";
import { gate } from "@/server/gate";
import { store } from "@/server/store";
import type { Version } from "@/server/content";

export const metadata: Metadata = { title: "Website" };
const groups = [["pages", "Pages"], ["sell", "What you sell"], ["details", "Details"], ["old", "Old design"]] as const;
const extra = [
  { id: "menus", href: "/admin/website/menus", title: "Menus", about: "Show or hide pages in the menus", group: "details" },
  { id: "search", href: "/admin/website/search", title: "Google titles", about: "What Google shows for each page", group: "details" },
  { id: "verses", href: "/admin/verses", title: "Sanskrit verses", about: "The verse behind every section", group: "pages" },
  { id: "words", href: "/admin/words", title: "Words and translations", about: "Any other text, in three languages", group: "details" },
];

export default gate("site", async () => {
  const now = Date.now();
  const recent = (await store.all<Version>("history")).sort((a, b) => b.at - a.at).slice(0, 6);
  const all = [...screens.map((s) => ({ ...s, href: `/admin/website/${s.id}` })), ...extra];
  return (
    <>
      <Head title="Website" sub="Pick what you want to change. It is on the website as soon as you save, and you can always go back." />
      {groups.map(([g, title], gi) => (
        <section key={g} className="mb-10">
          <h2 className="mb-4 font-display text-xl font-extrabold tracking-tight md:text-2xl">{title}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {all.filter((s) => s.group === g).map((s, i) => (
              <li key={s.id} className="dash-in" style={order(gi + i * 0.4)}>
                <Link href={s.href} className="group flex h-full min-h-24 items-center justify-between gap-4 rounded-2xl border border-line bg-card p-5 transition-colors hover:border-accent">
                  <span><strong className="flex flex-wrap items-center gap-2 font-display text-lg">{s.title}{s.id === "plans" && !features.dietPlans && <Tag tone="wait">Not on sale</Tag>}</strong><span className="mt-0.5 block text-sm text-muted">{s.about}</span></span>
                  <ArrowRight width={18} height={18} className="shrink-0 text-accent-text transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {recent.length > 0 && <section><h2 className="mb-3 font-display text-xl font-extrabold tracking-tight md:text-2xl">Latest changes</h2><ul className="divide-y divide-line border-y border-line">{recent.map((v) => <li key={`${v.at}${v.key}`} className="flex flex-wrap justify-between gap-x-6 py-3"><span className="font-semibold">{v.title}</span><span className="text-muted">{when(v.at, now)}, {v.who}</span></li>)}</ul></section>}
    </>
  );
});
