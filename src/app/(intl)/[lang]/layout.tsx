import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/SiteFrame";
import { isOtherLang, otherLangs } from "@/i18n/config";

/** Every page is made once and kept. A page with a new address, such as a new article, is made on its first visit and then kept too. */
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return otherLangs.map((lang) => ({ lang }));
}

/** Hindi (/hi) and Gujarati (/gu). Each page here is the English page with its words looked up in src/i18n/words. */
export default async function IntlLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isOtherLang(lang)) notFound();
  return <SiteFrame lang={lang}>{children}</SiteFrame>;
}
