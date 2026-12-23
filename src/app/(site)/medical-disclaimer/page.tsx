import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";
import { medical } from "@/content/legal";

export const metadata = legalMetadata(medical);

export default function Page() {
  return <LegalPage doc={medical} />;
}
