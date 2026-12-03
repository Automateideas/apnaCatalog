import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { unstable_cache } from "next/cache";
import { ChevronDown, Play, Search } from "lucide-react";
import { and, desc, eq, ilike, isNotNull, or, sql } from "drizzle-orm";
import { db, isDbConfigured } from "@/db";
import { items, shops } from "@/db/schema";
import { clearancePriceOf, dealPercentOf } from "@/lib/item-options";
import { IconBadge } from "@/components/Icon";
import { BusinessTypeIcon } from "@/components/BusinessTypeIcon";
import { NearbyShops } from "@/components/NearbyShops";
import type { ShopCardData } from "@/components/ShopCard";
import { ShopList, ShopViewToggle } from "@/components/ShopList";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getUser } from "@/lib/auth";
import { BUSINESS_TYPES, FREE_ITEM_LIMIT, getBusinessType, PLANS } from "@/lib/catalog-config";
import { listedShop, paidNow, shopRankScore } from "@/lib/shop-stats";
import { citySlugOf, cx, formatPrice, SITE_NAME, siteUrl } from "@/lib/utils";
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

      <section>
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pt-8 pb-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:pt-14 lg:pb-16">
          <div>
            <h1 className="max-w-[15ch] text-[2.6rem] font-bold text-balance text-ink sm:text-6xl lg:text-7xl dark:text-slate-100">
              See what&apos;s on offer before you go.
            </h1>
            <p className="mt-4 max-w-[38ch] text-lg text-muted-foreground lg:text-xl">
              Local businesses put their items and prices here. Pick what you need and order on WhatsApp.
            </p>

            <form
              action="/"
              className="mt-7 flex max-w-xl flex-col gap-2 rounded-3xl bg-card p-2 shadow-[0_0_0_1px_var(--border),0_10px_30px_rgb(27_29_41/0.08)] sm:flex-row sm:items-center sm:rounded-full sm:pl-5"
            >
              {filters.type && <input type="hidden" name="type" value={filters.type} />}
              <label className="flex min-w-0 flex-1 items-center gap-2.5 px-3 sm:px-0">
                <Search aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                <span className="sr-only">Search businesses by name</span>
                <input
                  name="q"
                  defaultValue={filters.q}
                  placeholder="Search businesses"
                  maxLength={60}
                  className="min-h-12 w-full min-w-0 bg-transparent text-lg outline-none placeholder:text-muted-foreground"
                />
              </label>
              <label className="relative sm:w-44">
                <span className="sr-only">City</span>
                <select
                  name="city"
                  defaultValue={filters.city}
                  className="min-h-12 w-full appearance-none rounded-full bg-surface py-2 pr-9 pl-4 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">All cities</option>
                  {data?.cities.map((c) => (
                    <option key={c.citySlug} value={c.citySlug}>
                      {c.city} ({c.total})
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              </label>
              <Button type="submit" size="lg">
                Search
              </Button>
            </form>
          </div>

          <HeroPhone />
        </div>
      </section>

      <main id="shops" className="mx-auto w-full max-w-7xl flex-1 scroll-mt-14 px-4 pb-6 sm:px-6">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl dark:text-slate-100">What are you looking for?</h2>
        {/* Phone: one row you swipe sideways. Wider screens show every type in a grid. */}
        <nav
          aria-label="Business type"
          className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fill,minmax(96px,1fr))] sm:gap-x-2 sm:gap-y-5 sm:overflow-visible sm:px-0"
        >
          {[{ id: "", name: "All" }, ...BUSINESS_TYPES.filter((t) => t.id !== "other")].map((t) => {
            const active = filters.type === t.id;
            return (
              <Link
                key={t.id || "all"}
                href={link({ type: t.id })}
                aria-current={active ? "page" : undefined}
                className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center text-sm leading-tight font-medium text-ink sm:w-auto dark:text-slate-200"
              >
                <span
                  className={cx(
                    "flex size-16 items-center justify-center rounded-full transition-colors sm:size-18",
                    active
                      ? "bg-brand text-white"
                      : "bg-surface text-brand group-hover:bg-brand-soft dark:group-hover:bg-card",
                  )}
                >
                  <BusinessTypeIcon type={t.id || "all"} className="size-7" />
                </span>
                {t.name}
              </Link>
            );
          })}
        </nav>

        {clearance.length > 0 && (
          <section id="clearance" aria-labelledby="clearance-heading" className="mt-12">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="clearance-heading" className="text-2xl font-bold text-ink sm:text-3xl dark:text-slate-100">
                Clearance{cityName ? ` in ${cityName}` : ""}
              </h2>
              <p className="text-sm text-muted-foreground">Old stock at lower prices</p>
            </div>
            {/* Phone: one row you swipe sideways. Wider screens show a grid. */}
            <ul className="no-scrollbar -mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
              {clearance.map((item) => (
                <li key={item.id} className="w-36 shrink-0 snap-start sm:w-auto">
                  <Link
                    href={`/${item.shopSlug}/i/${item.id}`}
                    className="group block"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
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
                      <span className="absolute top-2 left-2 rounded-full bg-tag px-2 py-0.5 text-xs font-bold text-on-tag">
                        {dealPercentOf(item)}% off
                      </span>
                      {item.videoUrl && (
                        <span className="absolute right-2 bottom-2 flex items-center gap-0.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          <Play className="size-2.5 fill-white" /> Video
                        </span>
                      )}
                    </div>
                    <div className="pt-2">
                      <p className="line-clamp-1 text-[0.95rem] font-semibold text-ink group-hover:underline dark:text-slate-100">{item.name}</p>
                      <p className="text-[0.95rem]">
                        <span className="font-bold text-ink dark:text-slate-100">{formatPrice(item.clearancePrice!)}</span>
                        <span className="ml-1.5 text-sm text-muted-foreground line-through">{formatPrice(item.price)}</span>
                      </p>
                      <p className="line-clamp-1 text-sm text-muted-foreground">
                        {item.shopName}, {item.city}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-12 flex items-center justify-between gap-3">
          <h2 className="min-w-0 text-xl font-bold text-ink sm:text-3xl dark:text-slate-100">{heading}</h2>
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
          <Card className="mt-4 rounded-3xl border-0 bg-surface px-6 py-12 text-center">
            <IconBadge name="store" />
            <p className="mt-3 text-lg font-semibold text-ink dark:text-slate-100">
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

        <section
          id="how-it-works"
          className="mt-16 grid scroll-mt-20 gap-10 rounded-[2rem] bg-surface px-5 py-10 sm:px-10 lg:grid-cols-2 lg:px-14 lg:py-16"
        >
          <div>
            <h2 className="text-4xl font-bold text-ink lg:text-6xl dark:text-slate-100">Your business, online in 2 minutes.</h2>
            <p className="mt-4 max-w-[36ch] text-lg text-muted-foreground">
              Free forever for up to {FREE_ITEM_LIMIT} items. Paid plans from ₹{PLANS.starter.priceMonthly} a month when you need more.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login" className={buttonVariants({ size: "lg" })}>
                Add your business free
              </Link>
              <Link href="/pricing" className={buttonVariants({ size: "lg", variant: "outline", className: "border-0" })}>
                See pricing
              </Link>
            </div>
          </div>
          {/* A real sequence, so the steps are numbered. */}
          <ol className="grid content-start gap-3">
            {[
              ["Add your items", "Name, price and a photo, all from your phone."],
              ["Share your link", "On WhatsApp, or print the QR code for your counter."],
              ["Get orders on WhatsApp", "Customers pick items and the order lands in your chat."],
            ].map(([title, text], i) => (
              <li key={title} className="flex items-start gap-4 rounded-2xl bg-card p-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</span>
                <div>
                  <h3 className="font-bold text-ink dark:text-slate-100">{title}</h3>
                  <p className="mt-0.5 text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

/**
 * What the product does, shown as the thing itself: a business's catalog on a phone, and the
 * order it sends on WhatsApp. An illustration (aria-hidden), so its sample content is fixed.
 */
// Fixed colours on purpose: it pictures a real (light) catalog, so it looks the same in dark mode,
// and the .dark .bg-white / .bg-ink overrides in globals.css must not repaint it.
function HeroPhone() {
  const items: [string, string, string][] = [
    ["Kaju katli, 500 g", "₹520", "bg-tag-soft"],
    ["Motichoor laddoo", "₹360", "bg-amber-50"],
    ["Soan papdi", "₹180", "bg-[#f3f4f7]"],
    ["Gift box, 1 kg", "₹950", "bg-tag-soft"],
  ];
  return (
    <div aria-hidden="true" className="relative mx-auto hidden w-full max-w-md justify-center pb-6 lg:flex">
      <div className="w-[300px] rounded-[44px] bg-[#1b1d29] p-2.5 shadow-[0_40px_80px_rgb(27_29_41/0.22)]">
        <div className="h-[560px] overflow-hidden rounded-[35px] bg-[#ffffff] text-[#1b1d29]">
          <div className="flex items-center gap-2.5 px-4 pt-6 pb-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-tag-soft font-extrabold text-[#b35f00]">S</span>
            <span className="leading-tight">
              <span className="block text-[15px] font-bold">Shree Balaji Sweets</span>
              <span className="text-xs text-[#5b6072]">Vaishali, open till 10 pm</span>
            </span>
          </div>
          <div className="flex gap-1.5 px-4 text-xs font-semibold">
            <span className="rounded-full bg-[#1b1d29] px-2.5 py-1 text-white">Mithai</span>
            <span className="rounded-full bg-[#f3f4f7] px-2.5 py-1">Namkeen</span>
            <span className="rounded-full bg-[#f3f4f7] px-2.5 py-1">Gift boxes</span>
          </div>
          <div className="grid grid-cols-2 gap-3 px-4 py-3.5">
            {items.map(([name, price, bg]) => (
              <div key={name}>
                <div className={cx("aspect-square rounded-2xl", bg)} />
                <p className="mt-1.5 text-[13px] leading-tight font-semibold">{name}</p>
                <p className="text-sm font-extrabold">{price}</p>
              </div>
            ))}
          </div>
          <div className="mx-4 mt-1 flex justify-between rounded-full bg-whatsapp px-3.5 py-2.5 text-[13px] font-bold text-white">
            <span>2 items, ₹880</span>
            <span>Order on WhatsApp</span>
          </div>
        </div>
      </div>
      <div className="absolute top-56 left-0 w-56 rounded-2xl bg-[#ffffff] p-3.5 text-sm leading-snug text-[#1b1d29] shadow-[0_0_0_1px_var(--border),0_18px_40px_rgb(27_29_41/0.14)]">
        <p className="flex items-center gap-1.5 font-bold">
          <span className="size-2 rounded-full bg-whatsapp" />
          New order on WhatsApp
        </p>
        <p className="mt-1.5 text-[#5b6072]">Kaju katli ×1, Motichoor laddoo ×1</p>
        <p className="mt-1 text-base font-extrabold">₹880</p>
      </div>
    </div>
  );
}
