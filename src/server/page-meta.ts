import "server-only";
import type { Metadata } from "next";
import { seo } from "@/content/seo";
import { loadSite } from "@/server/site";

/** A page's title and description, using what the admin set for that address if anything */
export const pageMeta = (path: string, make: () => Metadata) => {
  async function generateMetadata(): Promise<Metadata> {
    await loadSite();
    const own = make();
    const set = seo[path];
    if (!set) return own;
    return { ...own, ...(set.title && { title: path === "/" ? { absolute: set.title } : set.title }), ...(set.description && { description: set.description }) };
  }
  /** Without the admin's changes, for the admin to show */
  return Object.assign(generateMetadata, { usual: make });
};
