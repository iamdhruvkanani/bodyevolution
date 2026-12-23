import Page, { generateMetadata as english, generateStaticParams } from "@/app/(site)/workout-programs/[id]/page";
import { intlMeta } from "@/i18n/meta";

export { generateStaticParams };
export const generateMetadata = intlMeta(english);
export default Page;
