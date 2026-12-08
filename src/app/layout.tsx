import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, Anek_Latin } from "next/font/google";
import { DevFeedback } from "@/components/DevFeedback";
import { Feedback } from "@/components/dialogs";
import { ServiceWorker } from "@/components/ServiceWorker";
import { SITE_NAME, siteUrl } from "@/lib/utils";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Anek (Ek Type, an Indian foundry): one family for headings and text. The Latin cut has the
// width axis that headings are stretched with; the Devanagari cut draws Hindi names and text.
const appFont = Anek_Latin({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-app",
  display: "swap",
});
// Not preloaded: the file is 250 KB and most pages have no Hindi text. The browser fetches it
// only when a page shows Devanagari (its unicode-range), which then swaps in.
const appFontHindi = Anek_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-app-hindi",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE_NAME} - Online catalog for your business`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Make a free online catalog for your business in 2 minutes. Share one link, get orders on WhatsApp. Find local businesses in your city.",
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_IN" },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${appFont.variable} ${appFontHindi.variable} h-full antialiased`}
    >
      <body
        className="flex min-h-full flex-col overflow-x-hidden"
        cz-shortcut-listen="true"
      >
        <SpeedInsights />
        {children}
        <DevFeedback />
        {/* Toasts and dialogs for every page, the public shop and home pages included. */}
        <Feedback />
        <ServiceWorker />
      </body>
    </html>
  );
}
