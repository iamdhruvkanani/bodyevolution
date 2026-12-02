import Image from "next/image";
import { siteConfig } from "@/config/site";

/**
 * Brand logo. Both variants are rendered and CSS shows the right one for the
 * current theme, so there is no flash when the theme loads or changes:
 *  - light theme: navy + coral  (Desktop_Main.svg)
 *  - dark theme:  white + coral (Desktop_Alternate.svg)
 */
export function Logo({ className = "" }: { className?: string }) {
  const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
  return (
    <>
      <Image
        className={`theme-light-only ${className}`}
        src="/logo/Desktop_Main.svg"
        alt={alt}
        width={543}
        height={94}
        priority
      />
      <Image
        className={`theme-dark-only ${className}`}
        src="/logo/Desktop_Alternate.svg"
        alt={alt}
        width={543}
        height={93}
        priority
      />
    </>
  );
}
