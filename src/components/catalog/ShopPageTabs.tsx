"use client";

import { useState, type ReactNode } from "react";
import { Home, ShoppingBag, Star, Phone, MapPin, Heart } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { useStored } from "@/lib/use-stored";
import { cx } from "@/lib/utils";
import { CATALOG_EVENT, type CatalogRequest } from "./catalog-events";

const WaIcon = ({ className, white }: { className?: string; white?: boolean }) =>
  white ? (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  ) : (
    <img src="/whatsapp-icon.svg" alt="" className={className} />
  );

export type ShopTab = "home" | "catalog" | "reviews";

type Props = {
  name: string;
  shopId: string;
  logoUrl: string | null;
  accentColor: string;
  waHref: string;
  phone: string | null;
  directionsUrl: string | null;
  hasReviews: boolean;
  /** The tab from the link (?tab=catalog), read on the server so the page opens on it without a jump. */
  initialTab: ShopTab;
  homeContent: ReactNode;
  catalogContent: ReactNode;
  reviewsContent: ReactNode;
};

const TABS = [
  { id: "home" as const, label: "Home", icon: Home },
  { id: "catalog" as const, label: "Catalog", icon: ShoppingBag },
  { id: "reviews" as const, label: "Reviews", icon: Star },
];

export function ShopPageTabs({
  name,
  shopId,
  logoUrl,
  accentColor,
  waHref,
  phone,
  directionsUrl,
  hasReviews,
  initialTab,
  homeContent,
  catalogContent,
  reviewsContent,
}: Props) {
  const [tab, setTab] = useState<ShopTab>(initialTab);

  const switchTab = (t: ShopTab) => {
    setTab(t);
    const url = new URL(window.location.href);
    if (t === "home") url.searchParams.delete("tab");
    else url.searchParams.set("tab", t);
    window.history.replaceState(null, "", url.toString());
    window.scrollTo({ top: 0 });
  };

  /** Heart and cart buttons: open the catalog, then ask it to show favorites or open the cart. */
  const openInCatalog = (what: CatalogRequest) => {
    switchTab("catalog");
    // After the catalog has mounted (it may not be on screen yet).
    window.setTimeout(() => window.dispatchEvent(new CustomEvent(CATALOG_EVENT, { detail: what })), 0);
  };

  const [rawCart] = useStored(`ac-cart-${shopId}`);
  const [rawFavs] = useStored(`ac-favs-${shopId}`);

  const cartCount = (() => {
    if (!rawCart) return 0;
    try {
      const obj = JSON.parse(rawCart) as Record<string, unknown>;
      return Object.values(obj).reduce<number>(
        (n, v) => n + (typeof v === "number" && v > 0 ? v : 0),
        0,
      );
    } catch {
      return 0;
    }
  })();

  const favsCount = (() => {
    if (!rawFavs) return 0;
    try {
      return (JSON.parse(rawFavs) as string[]).length;
    } catch {
      return 0;
    }
  })();

  const tabs = TABS.filter((t) => t.id !== "reviews" || hasReviews);

  const content: Record<ShopTab, ReactNode> = {
    home: homeContent,
    catalog: catalogContent,
    reviews: reviewsContent,
  };

  return (
    <>
      {/* ── Desktop: sticky top navbar ── */}
      <nav data-part="top-nav" className="no-print sticky top-0 z-40 hidden border-b border-(--t-border) bg-(--t-surface)/95 backdrop-blur sm:block">
        <div className="mx-auto flex h-14 w-full max-w-screen-2xl items-center gap-6 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => switchTab("home")}
            className="flex shrink-0 items-center gap-2.5"
          >
            <Avatar name={name} src={logoUrl} color={accentColor} className="h-8 w-8 text-xs" />
            <span className="max-w-[10rem] truncate text-sm font-semibold text-(--t-text)">
              {name}
            </span>
          </button>

          <div className="flex items-center gap-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTab(t.id)}
                className={cx(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  tab === t.id
                    ? "bg-(--ps) text-(--pa)"
                    : "text-(--t-muted) hover:text-(--t-text)",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openInCatalog("favorites")}
              aria-label={`Favorites${favsCount > 0 ? ` (${favsCount})` : ""}`}
              className={cx(
                "relative rounded-lg p-2 transition-colors",
                favsCount > 0
                  ? "text-red-500 hover:bg-red-50"
                  : "text-(--t-muted) hover:bg-(--ps) hover:text-(--t-text)",
              )}
            >
              <Heart className={cx("size-4", favsCount > 0 && "fill-current")} />
              {favsCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                  {favsCount > 9 ? "9+" : favsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => openInCatalog("cart")}
              aria-label={`Cart${cartCount > 0 ? ` (${cartCount})` : ""}`}
              className="relative rounded-lg p-2 text-(--t-muted) transition-colors hover:bg-(--ps) hover:text-(--t-text)"
            >
              <ShoppingBag className="size-4" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-(--p) text-[9px] font-bold text-(--pt)">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </button>
            <span className="mx-0.5 h-5 w-px bg-(--t-border)" />
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#128c4a] px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#0e733c]"
            >
              <WaIcon className="size-3.5" white /> WhatsApp
            </a>
            {phone && (
              <a
                href={`tel:+91${phone}`}
                className="rounded-lg p-2 text-(--t-muted) transition-colors hover:bg-(--ps) hover:text-(--t-text)"
                aria-label="Call"
              >
                <Phone className="size-4" />
              </a>
            )}
            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg p-2 text-(--t-muted) transition-colors hover:bg-(--ps) hover:text-(--t-text)"
                aria-label="Directions"
              >
                <MapPin className="size-4" />
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* ── Tab content ── */}
      {content[tab]}

      {/* ── Mobile: fixed bottom navbar ── */}
      <nav data-part="bottom-nav" className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-(--t-border) bg-(--t-surface)/95 backdrop-blur sm:hidden">
        <div className="mx-auto flex h-14 max-w-lg items-stretch">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTab(t.id)}
              className={cx(
                "flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors",
                tab === t.id ? "text-(--pa)" : "text-(--t-muted)",
              )}
            >
              <t.icon className={cx("size-5", tab === t.id && "fill-current")} />
              {t.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => openInCatalog("favorites")}
            className={cx(
              "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors",
              favsCount > 0 ? "text-red-500" : "text-(--t-muted)",
            )}
          >
            <Heart className={cx("size-5", favsCount > 0 && "fill-current")} />
            Wishlist
            {favsCount > 0 && (
              <span className="absolute top-1 right-1/2 ml-3 flex size-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                {favsCount > 9 ? "9+" : favsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => openInCatalog("cart")}
            className="relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-(--t-muted)"
          >
            <ShoppingBag className="size-5" />
            Cart
            {cartCount > 0 && (
              <span className="absolute top-1 right-1/2 ml-3 flex size-3.5 items-center justify-center rounded-full bg-(--p) text-[8px] font-bold text-(--pt)">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-(--t-text)"
          >
            <WaIcon className="size-5" />
            WhatsApp
          </a>
        </div>
      </nav>
    </>
  );
}
