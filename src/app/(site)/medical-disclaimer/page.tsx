import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";
import { medical } from "@/content/legal";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/medical-disclaimer", () => legalMetadata(medical));

export default function Page() {
  return <LegalPage doc={medical} />;
}
