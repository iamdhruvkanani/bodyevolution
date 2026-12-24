import type { ReactNode } from "react";
import { Analytics } from "@/components/analytics/Analytics";
import { Counter } from "@/components/analytics/Counter";
import { ReferralNote } from "@/components/cart/ReferralNote";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeaderV1 } from "@/components/HeaderV1";
import { LangMemory } from "@/components/LangMemory";
import { RevealRoot } from "@/components/motion/RevealRoot";
import { features } from "@/config/features";
import { LangProvider } from "@/i18n/client";
import type { Lang } from "@/i18n/config";
import { siteDict } from "@/i18n/dict";

/** Header, page and footer of the public website, plus the scroll reveals. The client dashboard uses its own frame. */
export async function SiteFrame({ children, lang = "en" }: { children: ReactNode; lang?: Lang }) {
  return (
    <LangProvider lang={lang} dict={await siteDict(lang)}>
      <div lang={lang} className="flex min-h-dvh flex-col">
        {features.headerVersion === "v1" ? <HeaderV1 /> : <Header />}
        <main className="flex-1">{children}</main>
        <Footer />
        <RevealRoot />
        <ReferralNote />
        <Analytics />
        <Counter />
        <LangMemory />
      </div>
    </LangProvider>
  );
}
