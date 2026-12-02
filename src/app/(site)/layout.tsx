import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

/** The public website: announcement strip + header, the page, and the footer. The client dashboard uses its own layout. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
