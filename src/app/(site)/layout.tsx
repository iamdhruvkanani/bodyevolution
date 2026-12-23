import { SiteFrame } from "@/components/SiteFrame";

/** The public website: every page here gets the header, the footer and the scroll reveals. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteFrame>{children}</SiteFrame>;
}
