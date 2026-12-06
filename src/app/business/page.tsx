import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Play, Search } from "lucide-react";
import { isDbConfigured } from "@/db";
import { dealPercentOf } from "@/lib/item-options";
import { IconBadge } from "@/components/Icon";
import { BusinessTypeIcon } from "@/components/BusinessTypeIcon";
import { NearbyShops } from "@/components/NearbyShops";
import { ShopList, ShopViewToggle } from "@/components/ShopList";
import { CustomerHeader, SiteFooter } from "@/components/SiteChrome";
import { getUser } from "@/lib/auth";
import { BUSINESS_TYPES, getBusinessType } from "@/lib/catalog-config";
import {
  cachedClearance,
  cachedShops,
  type loadClearance,
  type loadShops,
} from "@/lib/directory";
import { citySlugOf, cx, formatPrice, SITE_NAME, siteUrl } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

/** The business directory: customers search, filter by city and type, and find clearance deals. */
const BASE = "/business";

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** "new-delhi" → "New Delhi". Good enough for a page title without a database call. */
const cityFromSlug = (slug: string) =>
  slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * City and shop-type pages ("Gift shops in Ghaziabad") get their own title and canonical link,
 * so they can show in Google. Search results and later pages are kept out of the index.
 */
export async function generateMetadata({
  searchParams,
}: PageProps<"/business">): Promise<Metadata> {
  const params = await searchParams;
  const city = citySlugOf(first(params.city));
  const type = BUSINESS_TYPES.some((t) => t.id === first(params.type))
    ? first(params.type)
    : "";
  const page = Number.parseInt(first(params.page) || "1", 10) || 1;
  const q = first(params.q);

  const qs = new URLSearchParams();
  if (city) qs.set("city", city);
  if (type) qs.set("type", type);
  const canonical = qs.size ? `${BASE}?${qs}` : BASE;
  const robots = q || page > 1 ? { index: false, follow: true } : undefined;

  if (!city && !type)
    return {
      title: "Businesses near you: catalogs with prices",
      description:
        "See items and prices of local businesses before you go. Order on WhatsApp, no app needed.",
      alternates: { canonical },
      robots,
    };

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

export default async function BusinessDirectoryPage({ searchParams }: PageProps<"/business">) {
  const params = await searchParams;
  const filters = {
    city: citySlugOf(first(params.city)),
    type: BUSINESS_TYPES.some((t) => t.id === first(params.type))
      ? first(params.type)
      : "",
    q: first(params.q).slice(0, 60),
    page: Math.min(
      Math.max(Number.parseInt(first(params.page) || "1", 10) || 1, 1),
      500,
    ),
  };

  // Start the login check now; it runs while the shops load.
  const userPromise = getUser();

  let data: Awaited<ReturnType<typeof loadShops>> | null = null;
  let clearance: Awaited<ReturnType<typeof loadClearance>> = [];
  let problem: string | null = null;
  if (!isDbConfigured()) {
    problem =
      "The database is not connected yet. Add DATABASE_URL to .env.local (see README).";
  } else {
    try {
      // Clearance is left out of searches and later pages, where it would push the results down.
      const clearancePromise =
        !filters.q && filters.page === 1
          ? cachedClearance({ city: filters.city, type: filters.type })
          : Promise.resolve([]);
      [data, clearance] = await Promise.all([
        cachedShops(filters),
        clearancePromise,
      ]);
    } catch (error) {
      console.error("Business directory could not load shops", error);
      problem =
        "Businesses could not be loaded right now. Please try again in a minute.";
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
    return s ? `${BASE}?${s}` : BASE;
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
      target: `${siteUrl()}${BASE}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <CustomerHeader signedIn={Boolean(user)} />

      {/* A directory, not a landing page: a short title, then straight to search and the list. */}
      <section>
        <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-5 sm:px-6 lg:pt-8">
          <div>
            <h1 className="text-3xl font-bold text-balance text-ink sm:text-4xl dark:text-slate-100">
              {heading}
            </h1>
            <p className="mt-1.5 text-muted-foreground">
              See items and prices, then order on WhatsApp.
            </p>

            <form
              action={BASE}
              className="mt-4 flex max-w-3xl flex-col gap-2 rounded-3xl bg-card p-2 shadow-[0_0_0_1px_var(--border),0_10px_30px_rgb(27_29_41/0.08)] sm:flex-row sm:items-center sm:rounded-full sm:pl-5"
            >
              {filters.type && (
                <input type="hidden" name="type" value={filters.type} />
              )}
              <label className="flex min-w-0 flex-1 items-center gap-2.5 px-3 sm:px-0">
                <Search
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted-foreground"
                />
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
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                />
              </label>
              <Button type="submit" size="lg">
                Search
              </Button>
            </form>
          </div>
        </div>
      </section>

      <main
        id="shops"
        className="mx-auto w-full max-w-7xl flex-1 scroll-mt-14 px-4 pb-6 sm:px-6"
      >
        {/* One row you swipe sideways on every screen, so the list starts high on the page. */}
        <nav
          aria-label="Business type"
          className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6"
        >
          {[
            { id: "", name: "All" },
            ...BUSINESS_TYPES.filter((t) => t.id !== "other"),
          ].map((t) => {
            const active = filters.type === t.id;
            return (
              <Link
                key={t.id || "all"}
                href={link({ type: t.id })}
                aria-current={active ? "page" : undefined}
                className="group flex w-20 shrink-0 flex-col items-center gap-1.5 text-center text-xs leading-tight font-medium text-ink sm:w-22 sm:text-sm dark:text-slate-200"
              >
                <span
                  className={cx(
                    "flex size-14 items-center justify-center rounded-full transition-colors",
                    active
                      ? "bg-brand text-white"
                      : "bg-surface text-brand group-hover:bg-brand-soft dark:group-hover:bg-card",
                  )}
                >
                  <BusinessTypeIcon type={t.id || "all"} className="size-6" />
                </span>
                {t.name}
              </Link>
            );
          })}
        </nav>

        {clearance.length > 0 && (
          <section
            id="clearance"
            aria-labelledby="clearance-heading"
            className="mt-8"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="clearance-heading"
                className="text-2xl font-bold text-ink sm:text-3xl dark:text-slate-100"
              >
                Clearance{cityName ? ` in ${cityName}` : ""}
              </h2>
              <p className="text-sm text-muted-foreground">
                Old stock at lower prices
              </p>
            </div>
            {/* Phone: one row you swipe sideways. Wider screens show a grid. */}
            <ul className="no-scrollbar -mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
              {clearance.map((item) => (
                <li
                  key={item.id}
                  className="w-36 shrink-0 snap-start sm:w-auto"
                >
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
                      <p className="line-clamp-1 text-[0.95rem] font-semibold text-ink group-hover:underline dark:text-slate-100">
                        {item.name}
                      </p>
                      <p className="text-[0.95rem]">
                        <span className="font-bold text-ink dark:text-slate-100">
                          {formatPrice(item.clearancePrice!)}
                        </span>
                        <span className="ml-1.5 text-sm text-muted-foreground line-through">
                          {formatPrice(item.price)}
                        </span>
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

        <div className="mt-8 flex items-center justify-between gap-3">
          <h2 className="min-w-0 text-xl font-bold text-ink sm:text-2xl dark:text-slate-100">
            {filtered ? "Results" : "All businesses"}
          </h2>
          <ShopViewToggle className="ml-auto self-center" />
          {filtered && (
            <Link
              href={BASE}
              className="text-sm font-medium text-brand hover:underline"
            >
              Clear filters
            </Link>
          )}
        </div>

        {problem && (
          <Alert variant="destructive" className="mt-4">
            {problem}
          </Alert>
        )}

        {data && (
          <NearbyShops type={filters.type} q={filters.q}>
            {data.shops.length > 0 && (
              <ShopList shops={data.shops} className="mt-4" />
            )}

            {data.shops.length === 0 && (
              <Card className="mt-4 rounded-3xl border-0 bg-surface px-6 py-12 text-center">
                <IconBadge name="store" />
                <p className="mt-3 text-lg font-semibold text-ink dark:text-slate-100">
                  {filtered
                    ? "No businesses match this search yet."
                    : "No businesses are listed yet."}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Have a business? Add it free and be the first one here.
                </p>
                <Link
                  href="/login"
                  className={buttonVariants({ className: "mt-5" })}
                >
                  Add your business free
                </Link>
              </Card>
            )}

            {(filters.page > 1 || data.hasMore) && (
              <div className="mt-6 flex items-center justify-center gap-3">
                {filters.page > 1 && (
                  <Link
                    href={link({ page: filters.page - 1 })}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Previous page
                  </Link>
                )}
                <span className="text-sm text-slate-500">
                  Page {filters.page}
                </span>
                {data.hasMore && (
                  <Link
                    href={link({ page: filters.page + 1 })}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Next page
                  </Link>
                )}
              </div>
            )}
          </NearbyShops>
        )}

        <section className="mt-16 flex flex-col items-start justify-between gap-5 rounded-[2rem] bg-surface px-5 py-8 sm:flex-row sm:items-center sm:px-10">
          <div>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl dark:text-slate-100">
              Have a business?
            </h2>
            <p className="mt-1 max-w-[44ch] text-muted-foreground">
              Put your items and prices here and get orders on WhatsApp.
            </p>
          </div>
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            See how it works
          </Link>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
