import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeaderV1 } from "@/components/HeaderV1";
import { RevealRoot } from "@/components/motion/RevealRoot";
import { features } from "@/config/features";

/** Header, page and footer of the public website, plus the scroll reveals. The client dashboard uses its own frame. */
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      {features.headerVersion === "v1" ? <HeaderV1 /> : <Header />}
      <main className="flex-1">{children}</main>
      <Footer />
      <RevealRoot />
    </div>
  );
}
