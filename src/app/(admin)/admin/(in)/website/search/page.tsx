/** @jsxImportSource react */
import type { Metadata } from "next";
import { generateMetadata as home } from "@/app/(site)/page";
import { generateMetadata as about } from "@/app/(site)/about/page";
import { generateMetadata as blog } from "@/app/(site)/blog/page";
import { generateMetadata as book } from "@/app/(site)/book-consultation/page";
import { generateMetadata as contact } from "@/app/(site)/contact/page";
import { generateMetadata as plans } from "@/app/(site)/diet-plans/page";
import { generateMetadata as tools } from "@/app/(site)/free-tools/page";
import { generateMetadata as membership } from "@/app/(site)/membership/page";
import { generateMetadata as results } from "@/app/(site)/transformations/page";
import { generateMetadata as programs } from "@/app/(site)/workout-programs/page";
import { SearchEditor } from "@/components/admin/SiteBits";
import { Head } from "@/components/admin/kit";
import { getSiteUrl, siteConfig } from "@/config/site";
import { gate } from "@/server/gate";
import { loaded } from "@/server/loaded";

export const metadata: Metadata = { title: "Google titles" };
const pages = [["/", "Home", home], ["/book-consultation", "Consultation", book], ["/workout-programs", "Workout programs", programs], ["/diet-plans", "Diet plans", plans], ["/membership", "Membership", membership], ["/transformations", "Results", results], ["/free-tools", "Free tools", tools], ["/blog", "Blog", blog], ["/about", "About", about], ["/contact", "Contact", contact]] as const;
const words = (t: Metadata["title"]) => (typeof t === "string" ? t : t && "absolute" in t ? String(t.absolute) : `${siteConfig.name}: ${siteConfig.tagline}`);

export default gate("site", async () => {
  const { value, ...rest } = await loaded("seo");
  return (
    <>
      <Head title="Google titles" sub="What people see before they click. Leave a box empty to use the words shown in grey." back={["/admin/website", "Website"]} />
      <SearchEditor start={value} {...rest} brand={siteConfig.name} host={getSiteUrl().replace(/^https?:\/\//, "")} pages={pages.map(([path, label, make]) => { const m = make.usual(); return { path, label, title: words(m.title), description: String(m.description ?? "") }; })} />
    </>
  );
});
