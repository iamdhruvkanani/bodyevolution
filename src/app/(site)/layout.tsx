import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HeaderV1 } from "@/components/HeaderV1";
import { RevealRoot } from "@/components/motion/RevealRoot";
import { features } from "@/config/features";

/** The public website: announcement strip + header, the page, and the footer. The client dashboard uses its own layout. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      {features.headerVersion === "v1" ? <HeaderV1 /> : <Header />}
      <main className="flex-1">{children}</main>
      <Footer />
      <RevealRoot />
    </div>
  );
}
