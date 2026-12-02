import type { Metadata, Viewport } from "next";
import { Inter, Montserrat, Tiro_Devanagari_Sanskrit } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Splash } from "@/components/splash/Splash";
import { Header } from "@/components/Header";
import { getSiteUrl, siteConfig } from "@/config/site";
import "./globals.css";
import "./splash.css";
import "./parallax.css";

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

const title = `${siteConfig.name}: ${siteConfig.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title,
    description: siteConfig.description,
    url: "/",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

/**
 * Runs before first paint: applies the saved theme (light by default) and
 * skips the splash if it was already shown in this browser session.
 * Add ?splash to any URL to replay it.
 */
const initScript = `(function(){var d=document.documentElement;try{
d.dataset.theme=localStorage.getItem('be-theme')==='dark'?'dark':'light';
if(sessionStorage.getItem('be-splash-seen')&&!/[?&]splash\\b/.test(location.search)){d.dataset.splash='done';d.dataset.splashSeen='1'}
var m=document.querySelector('meta[name="theme-color"]');
if(m&&d.dataset.theme==='dark')m.setAttribute('content','#071c37');
}catch(e){d.dataset.theme='light'}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${display.variable} ${sans.variable} ${sanskrit.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
        <noscript>
          <style>{".vw{clip-path:none!important}.vs-fade{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="flex min-h-dvh flex-col">
        <Splash />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
