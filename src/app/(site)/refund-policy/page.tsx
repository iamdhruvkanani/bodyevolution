import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";
import { refunds } from "@/content/legal";

export const metadata = legalMetadata(refunds);

export default function Page() {
  return <LegalPage doc={refunds} />;
}
