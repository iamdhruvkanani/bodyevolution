import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";
import { terms } from "@/content/legal";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/terms", () => legalMetadata(terms));

export default function Page() {
  return <LegalPage doc={terms} />;
}
