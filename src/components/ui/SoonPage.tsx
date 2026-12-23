import Link from "@/i18n/Link";
import { PageHero } from "@/components/ui/PageHero";
import { ArrowRight } from "@/components/ui/Icons";
import { headerNav } from "@/config/site";
import { whispers } from "@/content/quotes";

/** A page with nothing on it yet (or a wrong address): says so, and offers the ways on. */
export function SoonPage({ crumb, title, intro }: { crumb: string; title: string; intro: string }) {
  return (
    <>
      <PageHero crumb={crumb} title={title} intro={intro} verse={whispers.transformations.sa} />
      <div className="container-page py-12 md:py-20">
        <ul className="grid divide-y divide-line border-y border-line md:grid-cols-2 md:gap-x-16 md:[&>li:nth-child(2)]:border-t-0">
          {[{ label: "Home", href: "/" }, { label: "Book a consultation", href: "/book-consultation" }, ...headerNav].map((l) => (
            <li key={l.href}><Link href={l.href} className="group flex min-h-16 items-center justify-between font-display text-xl font-extrabold transition-colors hover:text-accent-text">{l.label}<ArrowRight className="text-accent transition-transform group-hover:translate-x-1" /></Link></li>
          ))}
        </ul>
      </div>
    </>
  );
}
