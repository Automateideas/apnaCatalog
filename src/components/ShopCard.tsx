import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { ratingOf, Stars } from "@/components/Stars";
import { effectiveTheme, getBusinessType } from "@/lib/catalog-config";
import { cx } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export type ShopCardData = {
  slug: string;
  name: string;
  businessType: string;
  city: string;
  description: string | null;
  logoUrl: string | null;
  /** The first photo of the shop itself, for the grid view. */
  coverUrl: string | null;
  palette: string;
  theme: string | null;
  itemCount: number;
  ratingSum: number;
  ratingCount: number;
  featured: boolean;
};

/** How the home page lists shops: list (default), grid with the shop photo, or compact without photos. */
export type ShopView = "list" | "grid" | "compact";

function Rating({ shop, small }: { shop: ShopCardData; small?: boolean }) {
  return shop.ratingCount > 0 ? (
    <>
      {!small && <Stars value={ratingOf(shop)} />}
      <span className="font-semibold text-ink dark:text-slate-100">{small ? "★ " : ""}{ratingOf(shop).toFixed(1)}</span>
      <span className="text-muted-foreground">({shop.ratingCount})</span>
    </>
  ) : (
    <span className="text-muted-foreground">New business</span>
  );
}

export function ShopCard({
  shop,
  distance,
  view = "list",
}: {
  shop: ShopCardData;
  distance?: React.ReactNode;
  view?: ShopView;
}) {
  const type = getBusinessType(shop.businessType);
  const color = effectiveTheme(shop).palette.primary;
  const featured = shop.featured && (
    <Badge className={cx("absolute bg-tag-soft font-semibold text-[#8a4b00]", view === "grid" ? "top-2.5 right-2.5" : "top-3 right-3")}>
      Featured
    </Badge>
  );
  const distanceLine = distance && (
    <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-emerald-700">{distance}</p>
  );

  // Grid: the shop's own photo on top, its logo overlapping the edge.
  if (view === "grid") {
    return (
      <Link
        href={`/${shop.slug}`}
        className="group relative flex min-w-0 flex-col"
      >
        <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl" style={{ background: color }}>
          {shop.coverUrl && <Image src={shop.coverUrl} alt="" fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />}
        </div>
        {featured}
        <div className="relative px-1 pt-8 pb-1">
          <Avatar
            name={shop.name}
            src={shop.logoUrl}
            color={color}
            className="absolute -top-7 left-3 h-14 w-14 rounded-2xl text-lg ring-4 ring-white dark:ring-slate-900"
          />
          <h3 className="truncate text-lg font-bold text-ink group-hover:text-brand dark:text-slate-100">{shop.name}</h3>
          <p className="truncate text-sm text-muted-foreground">
            {type.name}, {shop.city}
          </p>
          {distanceLine}
          <div className="mt-1 flex items-center gap-1.5 text-sm">
            <Rating shop={shop} small />
          </div>
        </div>
      </Link>
    );
  }

  // Compact: no photos, so many shops fit on one screen.
  if (view === "compact") {
    return (
      <Link
        href={`/${shop.slug}`}
        className="group relative block min-w-0 rounded-2xl bg-surface px-3.5 py-3 hover:bg-brand-soft dark:hover:bg-card"
      >
        <h3 className="truncate text-sm font-bold text-ink group-hover:text-brand dark:text-slate-100">{shop.name}</h3>
        <p className="truncate text-xs text-muted-foreground">
          {type.name}
        </p>
        <div className="mt-1 flex items-center gap-1 text-xs">
          <Rating shop={shop} small />
        </div>
        {distance && <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-emerald-700">{distance}</p>}
      </Link>
    );
  }

  return (
    <Link
      href={`/${shop.slug}`}
      className="group relative flex min-w-0 gap-3.5 rounded-3xl bg-card p-3.5 shadow-[0_0_0_1px_var(--border)] transition-shadow hover:shadow-[0_0_0_1.5px_var(--color-brand),0_8px_24px_rgb(27_29_41/0.06)]"
    >
      {featured}
      <Avatar name={shop.name} src={shop.logoUrl} color={color} className="h-18 w-18 rounded-2xl text-xl" />
      <div className="min-w-0 flex-1">
        <h3 className={cx("truncate text-lg font-bold text-ink group-hover:text-brand dark:text-slate-100", shop.featured && "pr-16")}>{shop.name}</h3>
        <p className="truncate text-sm text-muted-foreground">
          {type.name}, {shop.city}
        </p>
        {distanceLine}
        <div className="mt-1.5 flex items-center gap-2 text-sm">
          <Rating shop={shop} />
          <span className="ml-auto text-muted-foreground">{shop.itemCount} items</span>
        </div>
      </div>
    </Link>
  );
}
