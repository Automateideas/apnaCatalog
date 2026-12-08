import type { Metadata, Viewport } from "next";
import type { ShopTab } from "@/components/catalog/ShopPageTabs";
import { getUser } from "@/lib/auth";
import { getBusinessType } from "@/lib/catalog-config";
import { getPublicShop } from "@/lib/shop-data";
import { accentFromHex, getTheme, resolveTheme } from "@/lib/themes";
import { CARD_SIZE, visitingCardPath } from "@/lib/visiting-card";

/**
 * Shared by /[slug] (cached, the same for everyone) and /[slug]/view, which src/proxy.ts serves
 * for links with ?tab= or ?theme=, so both answer with the same title and link preview.
 */
export async function shopMetadata(slug: string): Promise<Metadata> {
  const shop = await getPublicShop(slug);
  if (!shop) return { title: "Business not found", robots: { index: false } };

  const type = getBusinessType(shop.businessType);
  // "Other" reads oddly in a title, so that type is left out.
  const title =
    shop.businessType === "other"
      ? `${shop.name}, ${shop.city}`
      : `${shop.name} - ${type.name} in ${shop.city}`;
  const description =
    shop.description ||
    `See the catalog and prices of ${shop.name}, ${shop.city}. Order on WhatsApp.`;
  // Link previews (WhatsApp, Facebook) show the shop's visiting card, drawn in its own theme.
  const card = visitingCardPath(shop);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/${shop.slug}` },
    manifest: `/${shop.slug}/manifest.webmanifest`,
    icons: {
      icon: `/${shop.slug}/icon?size=192`,
      apple: `/${shop.slug}/icon?size=180`,
    },
    appleWebApp: { capable: true, title: shop.name, statusBarStyle: "default" },
    openGraph: {
      title,
      description,
      url: `/${shop.slug}`,
      images: [
        {
          url: card,
          ...CARD_SIZE,
          alt: `${shop.name} visiting card`,
          type: "image/png",
        },
      ],
    },
    twitter: { card: "summary_large_image", images: [card] },
  };
}

export async function shopViewport(slug: string): Promise<Viewport> {
  const shop = await getPublicShop(slug);
  if (!shop) return { themeColor: "#1b2340" };
  const { theme, accent } = resolveTheme(shop);
  // Phone status bar: dark headers keep it dark, the others use the shop colour.
  const color =
    theme.decor === "awning"
      ? accent.primary
      : theme.header === "hero"
        ? "#0b0f19"
        : theme.header === "cover"
          ? "#111111"
          : theme.header === "banner"
            ? theme.decor === "hazard"
              ? "#1c1917"
              : accent.primary
            : theme.colors.bg;
  return { themeColor: color };
}

type Query = Record<string, string | string[] | undefined>;

/** The tab a link asks for (?tab=catalog or ?tab=reviews); anything else opens Home. */
export function tabFrom(q: Query): ShopTab {
  return q.tab === "catalog" || q.tab === "reviews" ? q.tab : "home";
}

/**
 * ?theme=<id>&accent=<id> (or &color=<hex> for a custom colour) shows the page in another theme
 * without saving it. Only the business owner gets this, from "Preview" on the Theme page, and
 * local development, where every theme is checked with real items. Visitors always see the
 * saved theme.
 */
export async function previewTheme<
  T extends { theme: string | null; palette: string; customAccent?: unknown; ownerId: string },
>(shop: T, q: Query): Promise<T> {
  const theme = typeof q.theme === "string" ? q.theme : null;
  if (!theme) return shop;
  if (process.env.NODE_ENV !== "development" && !(await isOwnerOf(shop.ownerId))) return shop;
  const color =
    typeof q.color === "string" && /^#?[0-9a-f]{6}$/i.test(q.color)
      ? `#${q.color.replace("#", "")}`
      : null;
  const custom = color ? accentFromHex(color, Boolean(getTheme(theme)?.dark)) : null;
  return { ...shop, theme, palette: typeof q.accent === "string" ? q.accent : "", customAccent: custom };
}

/** Whether the signed-in user owns this business. A failed login check counts as "no". */
export async function isOwnerOf(ownerId: string): Promise<boolean> {
  try {
    return (await getUser())?.id === ownerId;
  } catch {
    return false;
  }
}
