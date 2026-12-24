import Page, { generateMetadata as english } from "@/app/(site)/transformations/page";
import { intlMeta } from "@/i18n/meta";

export const generateMetadata = intlMeta(english);
export default Page;
