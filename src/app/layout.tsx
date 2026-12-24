import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, Anek_Gujarati, Inter, Montserrat, Tiro_Devanagari_Sanskrit } from "next/font/google";
import { Splash } from "@/components/splash/Splash";
import { getSiteUrl, siteConfig, siteDescription } from "@/config/site";
import { shareCard } from "@/lib/seo";
import { loadSite, siteScript } from "@/server/site";
import "./globals.css";
import "./splash.css";
import "./parallax.css";
import "./motion.css";
import "./scripts.css";

// Montserrat is the closest free match to the wide geometric wordmark.
const display = Montserrat({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

// Devanagari for Sanskrit verses; its Latin-ext glyphs also cover transliteration marks (ā, ṃ, ḥ).
const sanskrit = Tiro_Devanagari_Sanskrit({
  variable: "--font-sanskrit",
  subsets: ["devanagari", "latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
});

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Hindi and Gujarati. Not preloaded: a browser fetches them only when such letters are on the page.
const hindi = Anek_Devanagari({ variable: "--font-hindi", subsets: ["devanagari"], preload: false });
const gujarati = Anek_Gujarati({ variable: "--font-gujarati", subsets: ["gujarati"], preload: false });

export async function generateMetadata(): Promise<Metadata> {
  await loadSite();
  const title = `${siteConfig.name}: ${siteConfig.tagline}`;
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: title, template: `%s | ${siteConfig.name}` },
    description: siteDescription(),
    applicationName: siteConfig.name,
    // Pages without their own picture use the site's. Next fills in each page's own title and text.
    openGraph: shareCard("site", siteConfig.name),
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

/**
 * Runs before first paint: applies the saved theme (light by default) and
 * skips the splash in the admin, and if it was already shown in this browser session.
 * Add ?splash to any URL to replay it.
 */
const initScript = `(function(){var d=document.documentElement;try{
d.dataset.theme=localStorage.getItem('be-theme')==='dark'?'dark':'light';
if(location.pathname.indexOf('/admin')===0||sessionStorage.getItem('be-splash-seen')&&!/[?&]splash\\b/.test(location.search)){d.dataset.splash='done';d.dataset.splashSeen='1'}
var m=document.querySelector('meta[name="theme-color"]');
if(m&&d.dataset.theme==='dark')m.setAttribute('content','#071c37');
}catch(e){d.dataset.theme='light'}})();`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Nothing below draws until the admin's changes are in place. The same changes go to the browser first of all.
  const changes = await siteScript();
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${display.variable} ${sans.variable} ${sanskrit.variable} ${hindi.variable} ${gujarati.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript + changes }} />
        <noscript>
          <style>{".vw{clip-path:none!important}.vs-fade{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body>
        <Splash />
        {children}
      </body>
    </html>
  );
}
