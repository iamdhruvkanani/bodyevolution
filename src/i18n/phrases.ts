import { live } from "@/lib/live";

/**
 * Words changed in the admin. The key is always the original English in the code:
 *   en: what to show instead of it
 *   hi, gu: its translation, instead of the one in src/i18n/words (or a new one)
 */
export const phrases = live("phrases", { en: {}, hi: {}, gu: {} } as Record<"en" | "hi" | "gu", Record<string, string>>);
