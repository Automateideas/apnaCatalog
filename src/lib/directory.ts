import { unstable_cache } from "next/cache";
import { and, desc, eq, ilike, isNotNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { items, shops } from "@/db/schema";
import { clearancePriceOf } from "@/lib/item-options";
import type { ShopCardData } from "@/components/ShopCard";
import { listedShop, paidNow, shopRankScore } from "@/lib/shop-stats";

/** The business directory (/business) and the few businesses the home page shows. */

export const PAGE_SIZE = 24;

export type City = { city: string; citySlug: string; total: number };

export type DirectoryFilters = {
  city: string;
  type: string;
  q: string;
  page: number;
};

export async function loadShops(filters: DirectoryFilters) {
  const q = filters.q.replace(/[\\%_]/g, "\\$&");
  const where = and(
    listedShop,
    filters.city ? eq(shops.citySlug, filters.city) : undefined,
    filters.type ? eq(shops.businessType, filters.type) : undefined,
    q
      ? or(ilike(shops.name, `%${q}%`), ilike(shops.description, `%${q}%`))
      : undefined,
  );

  const [rows, cities] = await Promise.all([
    db
      .select({
        slug: shops.slug,
        name: shops.name,
        businessType: shops.businessType,
        city: shops.city,
        description: shops.description,
        logoUrl: shops.logoUrl,
        coverUrl: sql<string | null>`${shops.shopPhotoUrls}[1]`,
        palette: shops.palette,
        theme: shops.theme,
        itemCount: shops.itemCount,
        ratingSum: shops.ratingSum,
        ratingCount: shops.ratingCount,
        featured: paidNow,
      })
      .from(shops)
      .where(where)
      .orderBy(desc(shopRankScore))
      .limit(PAGE_SIZE + 1)
      .offset((filters.page - 1) * PAGE_SIZE),
    db
      .select({
        city: sql<string>`min(${shops.city})`,
        citySlug: shops.citySlug,
        total: sql<number>`count(*)::int`,
      })
      .from(shops)
      .where(listedShop)
      .groupBy(shops.citySlug)
      .orderBy(desc(sql`count(*)`), shops.citySlug)
      .limit(200),
  ]);

  return {
    shops: rows.slice(0, PAGE_SIZE) as ShopCardData[],
    hasMore: rows.length > PAGE_SIZE,
    cities: cities as City[],
  };
}

const CLEARANCE_LIMIT = 12;

/** Items shops put on clearance, newest first, from listed shops in the chosen city and type. */
export async function loadClearance(filters: { city: string; type: string }) {
  try {
    const rows = await db
      .select({
        id: items.id,
        name: items.name,
        imageUrl: items.imageUrl,
        price: items.price,
        clearancePrice: items.clearancePrice,
        options: items.options,
        videoUrl: items.videoUrl,
        shopSlug: shops.slug,
        shopName: shops.name,
        city: shops.city,
      })
      .from(items)
      .innerJoin(shops, eq(items.shopId, shops.id))
      .where(
        and(
          isNotNull(items.clearancePrice),
          sql`${items.clearancePrice} > 0 AND ${items.clearancePrice} < ${items.price}`,
          eq(items.inStock, true),
          listedShop,
          filters.city ? eq(shops.citySlug, filters.city) : undefined,
          filters.type ? eq(shops.businessType, filters.type) : undefined,
        ),
      )
      .orderBy(desc(items.updatedAt))
      .limit(CLEARANCE_LIMIT);
    return rows.filter((r) => clearancePriceOf(r) != null);
  } catch (error) {
    // The row is extra; the shop list still shows without it.
    console.error("Could not load clearance items", error);
    return [];
  }
}

/**
 * These lists are the busiest reads and the same for every visitor, so they are kept in
 * Next.js' cache for a short time: a crowd of visitors costs one set of queries per filter,
 * not one per visit. New shops and prices show within this many seconds.
 */
const HOME_CACHE_SECONDS = 120;

// Not cached in local development: the local app and the live site share one database.
const cached = <A extends unknown[], R>(
  fn: (...args: A) => Promise<R>,
  key: string,
) =>
  process.env.NODE_ENV === "development"
    ? fn
    : unstable_cache(fn, ["home", key, "v1"], {
        revalidate: HOME_CACHE_SECONDS,
        tags: ["home"],
      });

export const cachedShops = cached(loadShops, "shops");
export const cachedClearance = cached(loadClearance, "clearance");
