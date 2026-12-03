import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/utils";

// The preview card shown when the site link is shared on WhatsApp, Facebook or X.
export const alt = `${SITE_NAME}: see what local businesses offer, with prices, before you go`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#FFFFFF",
          color: "#1B1D29",
          fontFamily: "sans-serif",
        }}
      >
        {/* The real mark and wordmark (src/components/SiteChrome.tsx, LogoMark). */}
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="84" height="84" viewBox="0 0 100 100">
            <rect width="100" height="100" rx="26" fill="#2346E0" />
            <circle cx="46" cy="54" r="21" fill="none" stroke="#FFFFFF" strokeWidth="11" />
            <rect x="62" y="20" width="11" height="68" rx="5.5" fill="#FFFFFF" />
            <circle cx="67.5" cy="28" r="4.5" fill="#FF8A00" />
          </svg>
          <div style={{ display: "flex", fontSize: 56, fontWeight: 700, letterSpacing: -1.5 }}>apnacatalog</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2.5, maxWidth: 980 }}>
            See what&apos;s on offer before you go.
          </div>
          <div style={{ fontSize: 34, color: "#5B6072" }}>
            See the catalog. Order on WhatsApp. Free for all businesses.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
