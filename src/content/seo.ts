import { live } from "@/lib/live";

/** Titles and descriptions for Google, changed in the admin. Empty = the page's own. Keyed by address, e.g. "/about". */
export const seo = live<Record<string, { title: string; description: string }>>("seo", {});
