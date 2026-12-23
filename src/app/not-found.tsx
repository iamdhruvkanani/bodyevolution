import { SiteFrame } from "@/components/SiteFrame";
import { SoonPage } from "@/components/ui/SoonPage";

/** The same message as (site)/not-found.tsx, for deeper addresses that match no page at all, e.g. /a/b */
export default function NotFound() {
  return (
    <SiteFrame>
      <SoonPage crumb="Page not found" title="This page is not here." intro="The address may be wrong, or the page has moved. Try one of these." />
    </SiteFrame>
  );
}
