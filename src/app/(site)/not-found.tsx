import { SoonPage } from "@/components/ui/SoonPage";

/** Shown inside the site for an address that does not exist, e.g. /something-old */
export default function NotFound() {
  return <SoonPage crumb="Page not found" title="This page is not here." intro="The address may be wrong, or the page has moved. Try one of these." />;
}
