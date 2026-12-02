import { siteConfig } from "@/config/site";

/** Slim message strip above the header. Empty `announcement` in site.ts hides it. */
export function AnnouncementBar() {
  if (!siteConfig.announcement) return null;
  return (
    <div className="bg-[#071c37] text-white">
      <p className="container-page flex min-h-9 items-center justify-center gap-2 py-2 text-center text-xs font-semibold leading-snug">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent" />
        {siteConfig.announcement}
      </p>
    </div>
  );
}
