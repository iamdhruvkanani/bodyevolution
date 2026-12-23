import type { Metadata } from "next";
import { HomeV2 } from "@/components/home-v2/HomeV2";
import { HomeV1 } from "@/components/home/HomeV1";
import { JsonLd } from "@/components/JsonLd";
import { organisationData } from "@/lib/seo";
import { features } from "@/config/features";
import { siteConfig } from "@/config/site";
import { alternatesFor } from "@/i18n/config";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name}: ${siteConfig.tagline}` },
  description: siteConfig.description,
  alternates: alternatesFor("/"),
};

/** Which Home page shows is set by `homeVersion` in src/config/features.ts. Both are kept. */
export default function Home() {
  return (
    <>
      <JsonLd data={organisationData()} />
      {features.homeVersion === "v1" ? <HomeV1 /> : <HomeV2 />}
    </>
  );
}
