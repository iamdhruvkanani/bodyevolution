import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";
import { privacy } from "@/content/legal";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/privacy", () => legalMetadata(privacy));

export default function Page() {
  return <LegalPage doc={privacy} />;
}
