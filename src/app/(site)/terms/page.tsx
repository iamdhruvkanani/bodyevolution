import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";
import { terms } from "@/content/legal";

export const metadata = legalMetadata(terms);

export default function Page() {
  return <LegalPage doc={terms} />;
}
