import type { Metadata } from "next";
import { alternatesFor, isOtherLang, languages, splitLang } from "@/i18n/config";
import { siteDict } from "@/i18n/dict";
import { shareCard } from "@/lib/seo";
import { translate } from "@/i18n/translate";

type Params = { params: Promise<{ lang: string; id: string; slug: string }> };
type English = Metadata | ((args: Params) => Promise<Metadata>);

/** The Hindi or Gujarati version of a page's title, description and addresses, made from the English ones. */
export const intlMeta = (english: English) =>
  async function generateMetadata({ params }: Params): Promise<Metadata> {
    const { lang } = await params;
    const en = typeof english === "function" ? await english({ params }) : english;
    if (!isOtherLang(lang)) return en;
    const dict = await siteDict(lang);
    const t = (s: unknown) => (typeof s === "string" ? translate(s, dict) : undefined);
    const path = splitLang(String(en.alternates?.canonical ?? "/")).path;
    return {
      ...en,
      title: typeof en.title === "string" ? t(en.title) : en.title && "absolute" in en.title ? { absolute: t(en.title.absolute)! } : en.title,
      description: t(en.description),
      alternates: alternatesFor(path, lang),
      openGraph: { ...(en.openGraph ?? shareCard("site", "Body Evolution")), locale: languages.find((l) => l.id === lang)!.locale },
    };
  };
