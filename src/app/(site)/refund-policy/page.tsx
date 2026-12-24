import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";
import { refunds } from "@/content/legal";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/refund-policy", () => legalMetadata(refunds));

export default function Page() {
  return <LegalPage doc={refunds} />;
}
