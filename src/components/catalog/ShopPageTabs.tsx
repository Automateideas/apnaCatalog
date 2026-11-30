"use client";

import { useState, useCallback, type ReactNode } from "react";
import { Home, ShoppingBag, Star, MessageCircle, Phone, MapPin } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { cx } from "@/lib/utils";

export type ShopTab = "home" | "catalog" | "reviews";

type Props = {
  name: string;
  logoUrl: string | null;
  accentColor: string;
  waHref: string;
  phone: string | null;
  directionsUrl: string | null;
  hasReviews: boolean;
  themeDark: boolean;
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
  logoUrl,
  accentColor,
  waHref,
  phone,
  directionsUrl,
  hasReviews,
  themeDark,
  homeContent,
  catalogContent,
  reviewsContent,
}: Props) {
  const [tab, setTab] = useState<ShopTab>("home");

  const switchTab = useCallback((t: ShopTab) => {
    setTab(t);
    window.scrollTo({ top: 0 });
  }, []);

  const tabs = TABS.filter((t) => t.id !== "reviews" || hasReviews);

  const content: Record<ShopTab, ReactNode> = {
    home: homeContent,
    catalog: catalogContent,
    reviews: reviewsContent,
  };

  return (
    <>
      {/* ── Desktop: sticky top navbar ── */}
      <nav className="no-print sticky top-0 z-40 hidden border-b border-(--t-border) bg-(--t-surface)/95 backdrop-blur sm:block">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-6 px-4 sm:px-6">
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
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#25d366] px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#22bf5b]"
            >
              <MessageCircle className="size-3.5" /> WhatsApp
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
            {!themeDark && <DarkModeToggle className="text-(--t-muted) hover:bg-(--ps) hover:text-(--t-text)" />}
          </div>
        </div>
      </nav>

      {/* ── Tab content ── */}
      {content[tab]}

      {/* ── Mobile: fixed bottom navbar ── */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-(--t-border) bg-(--t-surface)/95 backdrop-blur sm:hidden">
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
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-[#25d366]"
          >
            <MessageCircle className="size-5" />
            WhatsApp
          </a>
          {phone && (
            <a
              href={`tel:+91${phone}`}
              className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-(--t-muted)"
            >
              <Phone className="size-5" />
              Call
            </a>
          )}
        </div>
      </nav>
    </>
  );
}
