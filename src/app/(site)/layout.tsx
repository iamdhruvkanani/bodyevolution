import { SiteFrame } from "@/components/SiteFrame";

/** Every page is made once and kept. A page with a new address, such as a new article, is made on its first visit and then kept too. */
export const ensureStatic = "navigation";

/** The public website: every page here gets the header, the footer and the scroll reveals. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteFrame>{children}</SiteFrame>;
}
