import type { Metadata, Viewport } from "next";
import { Agentation } from "agentation";
import localFont from "next/font/local";
import { Feedback } from "@/components/dialogs";
import { ServiceWorker } from "@/components/ServiceWorker";
import { SITE_NAME, siteUrl } from "@/lib/utils";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";

const roobert = localFont({
  src: "../fonts/RoobertTRIALVF-BF67243fd545701.ttf",
  variable: "--font-roobert",
  display: "swap",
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
  themeColor: "#1B2340",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${roobert.variable} h-full antialiased`}>
      <body
        className="flex min-h-full flex-col overflow-x-hidden"
        cz-shortcut-listen="true"
      >
        <SpeedInsights />
        {children}
        <Agentation endpoint="http://localhost:4747" />
        {/* Toasts and dialogs for every page, the public shop and home pages included. */}
        <Feedback />
        <ServiceWorker />
      </body>
    </html>
  );
}
