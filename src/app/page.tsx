import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { unstable_cache } from "next/cache";
import { Play } from "lucide-react";
import { and, desc, eq, ilike, isNotNull, or, sql } from "drizzle-orm";
import { db, isDbConfigured } from "@/db";
import { items, shops } from "@/db/schema";
import { clearancePriceOf, dealPercentOf } from "@/lib/item-options";
import { IconBadge } from "@/components/Icon";
import { NearbyShops } from "@/components/NearbyShops";
import type { ShopCardData } from "@/components/ShopCard";
import { ShopList, ShopViewToggle } from "@/components/ShopList";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getUser } from "@/lib/auth";
import { BUSINESS_TYPES, FREE_ITEM_LIMIT, getBusinessType, PLANS } from "@/lib/catalog-config";
import { listedShop, paidNow, shopRankScore } from "@/lib/shop-stats";
import { citySlugOf, cx, formatPrice, SITE_NAME, siteUrl } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Button, buttonVariants } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

type City = { city: string; citySlug: string; total: number };

async function loadShops(filters: { city: string; type: string; q: string; page: number }) {
  const q = filters.q.replace(/[\\%_]/g, "\\$&");
  const where = and(
    listedShop,
    filters.city ? eq(shops.citySlug, filters.city) : undefined,
    filters.type ? eq(shops.businessType, filters.type) : undefined,
    q ? or(ilike(shops.name, `%${q}%`), ilike(shops.description, `%${q}%`)) : undefined,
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
async function loadClearance(filters: { city: string; type: string }) {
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
    console.error("Home page could not load clearance items", error);
    return [];
  }
}

/**
 * The home page is the busiest page and the same for every visitor, so its lists are kept in
 * Next.js' cache for a short time: a crowd of visitors costs one set of queries per filter,
 * not one per visit. New shops and prices show within this many seconds.
 */
const HOME_CACHE_SECONDS = 120;

// Not cached in local development: the local app and the live site share one database.
const cached = <A extends unknown[], R>(fn: (...args: A) => Promise<R>, key: string) =>
  process.env.NODE_ENV === "development"
    ? fn
    : unstable_cache(fn, ["home", key, "v1"], { revalidate: HOME_CACHE_SECONDS, tags: ["home"] });

const cachedShops = cached(loadShops, "shops");
const cachedClearance = cached(loadClearance, "clearance");

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** "new-delhi" → "New Delhi". Good enough for a page title without a database call. */
const cityFromSlug = (slug: string) => slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * City and shop-type pages ("Gift shops in Ghaziabad") get their own title and canonical link,
 * so they can show in Google. Search results and later pages are kept out of the index.
 */
export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const params = await searchParams;
  const city = citySlugOf(first(params.city));
  const type = BUSINESS_TYPES.some((t) => t.id === first(params.type)) ? first(params.type) : "";
  const page = Number.parseInt(first(params.page) || "1", 10) || 1;
  const q = first(params.q);

  const qs = new URLSearchParams();
  if (city) qs.set("city", city);
  if (type) qs.set("type", type);
  const canonical = qs.size ? `/?${qs}` : "/";
  const robots = q || page > 1 ? { index: false, follow: true } : undefined;

  if (!city && !type) return { alternates: { canonical }, robots };

  const typeName = type ? getBusinessType(type).name : "";
  const where = city ? ` in ${cityFromSlug(city)}` : "";
  // Type names already say what they are ("Gift shop", "Kirana / Grocery", "Medical store").
  const title = `${typeName || "Businesses"}${where}: catalogs with prices`;
  return {
    title: { absolute: `${title} | ${SITE_NAME}` },
    description: `See catalogs and prices of ${typeName ? typeName.toLowerCase() : "local"} businesses${where}. Order on WhatsApp, no app needed.`,
    alternates: { canonical },
    robots,
    openGraph: { title, url: canonical },
  };
}

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const filters = {
    city: citySlugOf(first(params.city)),
    type: BUSINESS_TYPES.some((t) => t.id === first(params.type)) ? first(params.type) : "",
    q: first(params.q).slice(0, 60),
    page: Math.min(Math.max(Number.parseInt(first(params.page) || "1", 10) || 1, 1), 500),
  };

  // Start the login check now; it runs while the shops load.
  const userPromise = getUser();

  let data: Awaited<ReturnType<typeof loadShops>> | null = null;
  let clearance: Awaited<ReturnType<typeof loadClearance>> = [];
  let problem: string | null = null;
  if (!isDbConfigured()) {
    problem = "The database is not connected yet. Add DATABASE_URL to .env.local (see README).";
  } else {
    try {
      // Clearance is left out of searches and later pages, where it would push the results down.
      const clearancePromise =
        !filters.q && filters.page === 1 ? cachedClearance({ city: filters.city, type: filters.type }) : Promise.resolve([]);
      [data, clearance] = await Promise.all([cachedShops(filters), clearancePromise]);
    } catch (error) {
      console.error("Home page could not load shops", error);
      problem = "Businesses could not be loaded right now. Please try again in a minute.";
    }
  }

  const user = await userPromise;

  const link = (changes: Partial<typeof filters>) => {
    const next = { ...filters, page: 1, ...changes };
    const qs = new URLSearchParams();
    if (next.city) qs.set("city", next.city);
    if (next.type) qs.set("type", next.type);
    if (next.q) qs.set("q", next.q);
    if (next.page > 1) qs.set("page", String(next.page));
    const s = qs.toString();
    return s ? `/?${s}` : "/";
  };

  const cityName = data?.cities.find((c) => c.citySlug === filters.city)?.city;
  const filtered = Boolean(filters.city || filters.type || filters.q);
  const heading = filters.type
    ? `${getBusinessType(filters.type).name}${cityName ? ` in ${cityName}` : ""}`
    : cityName
      ? `Businesses in ${cityName}`
      : "Businesses near you";

  // Lets Google show a search box for the site in its results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: siteUrl(),
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl()}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SiteHeader signedIn={Boolean(user)} />

      <section className="bg-brand text-white">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-14">
          <div>
            <h1 className="max-w-xl text-3xl font-extrabold sm:text-4xl lg:text-5xl">
              Your <span className="text-tag">City&apos;s</span> <span className="text-tag">Businesses</span>, with <span className="text-tag">Prices</span>, on your <span className="text-tag">Phone</span>.
            </h1>
            <p className="mt-3 max-w-lg text-lg text-white/80 lg:text-xl">
              Open any catalog, pick what you need, and connect with the business on WhatsApp.
            </p>

            <form action="/" className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row">
              {filters.type && <input type="hidden" name="type" value={filters.type} />}
              <Input
                name="q"
                defaultValue={filters.q}
                placeholder="Search by name"
                aria-label="Search by name"
                className="sm:flex-1"
                maxLength={60}
              />
              <NativeSelect
                name="city"
                defaultValue={filters.city}
                aria-label="City"
                className="sm:w-48"
              >
                <option value="">All cities</option>
                {data?.cities.map((c) => (
                  <option key={c.citySlug} value={c.citySlug}>
                    {c.city} ({c.total})
                  </option>
                ))}
              </NativeSelect>
              <Button variant="tag" type="submit">
                Search
              </Button>
            </form>
          </div>

          {/* What the product does, shown as the thing itself: an order arriving on WhatsApp. */}
          <div aria-hidden="true" className="relative mx-auto hidden w-full max-w-sm lg:block">
            <div className="-rotate-2 rounded-2xl rounded-tl-sm bg-white p-5 text-slate-800 shadow-xl">
              <p className="text-sm text-slate-500">New order on WhatsApp</p>
              <ul className="mt-3 space-y-1.5">
                {[
                  ["Photo Frame 8x10", "2", "₹900"],
                  ["Birthday Greeting Card", "3", "₹180"],
                  ["Teddy Bear, medium", "1", "₹670"],
                ].map(([item, qty, amount]) => (
                  <li key={item} className="flex items-baseline justify-between gap-3">
                    <span>
                      {item} <span className="text-slate-500">x {qty}</span>
                    </span>
                    <span className="font-semibold">{amount}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-dashed border-slate-300 pt-3 text-sm text-slate-500">
                Order details: apnacatalog.in/o/x7k2pq9d
              </p>
            </div>
            <div className="absolute -right-3 -bottom-6 rotate-6 rounded-lg bg-tag px-4 py-2 text-ink shadow-lg">
              <span className="block text-xs font-semibold">Total</span>
              <span className="font-display text-3xl leading-none font-extrabold">₹1,750</span>
            </div>
          </div>
        </div>
      </section>

      <main id="shops" className="mx-auto w-full max-w-7xl flex-1 scroll-mt-14 px-4 py-6 sm:px-6">
        {/* Phone: one row you swipe sideways. Wider screens have no swipe, so the types wrap onto more rows. */}
        <nav
          aria-label="Shop type"
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          <Link
            href={link({ type: "" })}
            className={cx(
              "rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap",
              !filters.type
                ? "border-brand bg-brand text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
            )}
          >
            All
          </Link>
          {BUSINESS_TYPES.filter((t) => t.id !== "other").map((t) => (
            <Link
              key={t.id}
              href={link({ type: t.id })}
              className={cx(
                "rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap",
                filters.type === t.id
                  ? "border-brand bg-brand text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
              )}
            >
              {t.name}
            </Link>
          ))}
        </nav>

        {clearance.length > 0 && (
          <section id="clearance" aria-labelledby="clearance-heading" className="mt-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="clearance-heading" className="text-xl font-bold text-slate-900">
                Clearance{cityName ? ` in ${cityName}` : ""}
              </h2>
              <p className="text-sm text-slate-500">Old stock at lower prices</p>
            </div>
            {/* Phone: one row you swipe sideways. Wider screens show a grid. */}
            <ul className="no-scrollbar -mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
              {clearance.map((item) => (
                <li key={item.id} className="w-36 shrink-0 snap-start sm:w-auto">
                  <Link
                    href={`/${item.shopSlug}/i/${item.id}`}
                    className="group block overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="relative aspect-square bg-slate-100">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt=""
                          fill
                          sizes="(max-width:640px) 144px, (max-width:1024px) 25vw, 16vw"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-300">
                          <IconBadge name="bag" />
                        </div>
                      )}
                      <span className="absolute top-2 left-2 rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
                        {dealPercentOf(item)}% off
                      </span>
                      {item.videoUrl && (
                        <span className="absolute right-2 bottom-2 flex items-center gap-0.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          <Play className="size-2.5 fill-white" /> Video
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="line-clamp-1 text-sm font-medium text-slate-900 group-hover:underline">{item.name}</p>
                      <p className="mt-0.5 text-sm">
                        <span className="font-bold text-slate-900">{formatPrice(item.clearancePrice!)}</span>
                        <span className="ml-1.5 text-xs text-slate-500 line-through">{formatPrice(item.price)}</span>
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {item.shopName}, {item.city}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-5 flex items-baseline justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">{heading}</h2>
          <ShopViewToggle className="ml-auto self-center" />
          {filtered && (
            <Link href="/" className="text-sm font-medium text-brand hover:underline">
              Clear filters
            </Link>
          )}
        </div>

        {problem && <Alert variant="destructive" className="mt-4">{problem}</Alert>}

        {data && (
        <NearbyShops type={filters.type} q={filters.q}>
        {data.shops.length > 0 && (
          <ShopList shops={data.shops} className="mt-4" />
        )}

        {data.shops.length === 0 && (
          <Card className="mt-4 px-6 py-12 text-center">
            <IconBadge name="store" />
            <p className="mt-3 font-semibold text-slate-900">
              {filtered ? "No businesses match this search yet." : "No businesses are listed yet."}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Have a business? Add it free and be the first one here.
            </p>
            <Link href="/login" className={buttonVariants({ className: "mt-5" })}>
              Add your business free
            </Link>
          </Card>
        )}

        {(filters.page > 1 || data.hasMore) && (
          <div className="mt-6 flex items-center justify-center gap-3">
            {filters.page > 1 && (
              <Link href={link({ page: filters.page - 1 })} className={buttonVariants({ variant: "outline" })}>
                Previous page
              </Link>
            )}
            <span className="text-sm text-slate-500">Page {filters.page}</span>
            {data.hasMore && (
              <Link href={link({ page: filters.page + 1 })} className={buttonVariants({ variant: "outline" })}>
                Next page
              </Link>
            )}
          </div>
        )}
        </NearbyShops>
        )}

        <section id="how-it-works" className="mt-12 scroll-mt-20 rounded-2xl bg-ink px-6 py-10 text-white sm:px-12 lg:px-16 lg:py-14">
          <h2 className="text-3xl font-bold lg:text-4xl">Have a business? Put your catalog online in 2 minutes.</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {[
              ["1. Add your items", "Name, price and a photo. Do it from your phone."],
              ["2. Share your link", "Send it on WhatsApp or print the QR code for your counter."],
              ["3. Get orders on WhatsApp", "Customers pick items and the order lands in your chat."],
            ].map(([title, text]) => (
              <div key={title}>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-slate-300">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link href="/login" className={buttonVariants({ variant: "tag" })}>
              Add your business free
            </Link>
            <span className="text-sm text-slate-300">
              Free forever for up to {FREE_ITEM_LIMIT} items. Paid plans from ₹{PLANS.starter.priceMonthly}/month.{" "}
              <Link href="/pricing" className="font-semibold text-white underline">
                See pricing
              </Link>
            </span>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
