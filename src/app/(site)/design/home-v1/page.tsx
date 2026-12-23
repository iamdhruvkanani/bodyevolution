import type { Metadata } from "next";
import { HomeV1 } from "@/components/home/HomeV1";

export const metadata: Metadata = {
  title: "Home, first version",
  robots: { index: false, follow: false },
};

/** Internal: the original Home page, kept for reference. Not linked, not indexed. */
export default function HomeV1Preview() {
  return <HomeV1 />;
}
