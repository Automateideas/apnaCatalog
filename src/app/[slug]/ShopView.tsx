import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { ShopHeader } from "@/components/catalog/ShopHeader";
import { Catalog } from "@/components/catalog/Catalog";
import { ShopDistance } from "@/components/catalog/ShopDistance";
import { ShopPhotos } from "@/components/catalog/ShopPhotos";
import { ShopPageTabs, type ShopTab } from "@/components/catalog/ShopPageTabs";
import { NewArrivals } from "@/components/catalog/NewArrivals";
import { OpenHours } from "@/components/catalog/OpenHours";
import { OwnerBannerGate } from "@/components/catalog/OwnerBannerGate";
import { ReportButton } from "@/components/ReportButton";
import { InstallButton } from "@/components/InstallButton";
import { LogoMark } from "@/components/LogoMark";
import { ratingOf, Stars } from "@/components/Stars";
import { getBusinessType, isPaid } from "@/lib/catalog-config";
import { themeCss } from "@/lib/theme-style";
import { isPropertyShop } from "@/lib/property";
import { resolveTheme } from "@/lib/themes";
import type { ShopPageData } from "@/lib/shop-data";
import { cx, directionsUrl, formatDate, SITE_NAME, siteUrl, waLink } from "@/lib/utils";
import { Icon } from "@/components/Icon";
import { PageViewTracker } from "@/components/PageViewTracker";
import { buttonVariants } from "@/components/ui/button";

type Props = {
  data: ShopPageData;
  /** The tab to open on (?tab=catalog). The cached page always opens on Home. */
  initialTab: ShopTab;
  /** The theme to draw the page in: the saved one, or a preview the owner asked for. */
  themed: Parameters<typeof resolveTheme>[0];
};

/**
 * The public business page. Renders the same for every visitor, so /[slug] can be cached as
 * static HTML; anything per visitor (owner banner, open now) is worked out in the browser.
 */
export function ShopView({ data, initialTab, themed }: Props) {
  const { shop, categories: cats, items: itemRows, reviews: reviewRows } = data;
  const slug = shop.slug;

  const type = getBusinessType(shop.businessType);
  const { theme, accent } = resolveTheme(themed);
  const paid = isPaid(shop);
  const rating = ratingOf(shop);
  const directions = directionsUrl(shop);
  const callNumber = shop.phone || shop.whatsapp;

  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: shop.name,
    url: `${siteUrl()}/${shop.slug}`,
    description: shop.description ?? undefined,
    image: [shop.logoUrl, ...shop.shopPhotoUrls].filter(Boolean),
    telephone: `+91${callNumber}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: shop.address ?? undefined,
      addressLocality: shop.city,
      addressCountry: "IN",
    },
    geo:
      shop.lat != null && shop.lng != null
        ? { "@type": "GeoCoordinates", latitude: shop.lat, longitude: shop.lng }
        : undefined,
    aggregateRating:
      shop.ratingCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: rating.toFixed(1),
            reviewCount: shop.ratingCount,
          }
        : undefined,
  };

  const action = "t-btn h-11 gap-1.5 px-1 text-sm font-semibold";
  // Drawn over the header's bottom edge, so they need a solid fill and a shadow.
  const overlap = theme.header === "banner" && theme.decor !== "hazard";
  const outline = cx(
    action,
    "border-(--t-border) bg-(--t-surface) text-(--t-text) hover:bg-(--ps)",
    overlap && "shadow-md",
  );
  // From sm up the top navbar (ShopPageTabs) has the Install button.
  const phoneOnly = "sm:hidden";

  const waHref = waLink(
    shop.whatsapp,
    `Hi ${shop.name}, I saw your catalog on ${SITE_NAME}.`,
  );

  // Jewellery, furniture and property are bought after a visit, so those pages offer one.
  const visitHref = ["jewellery", "furniture", "property"].includes(shop.businessType)
    ? waLink(
        shop.whatsapp,
        shop.businessType === "property"
          ? `Hi ${shop.name}, I would like a site visit. When can we go?`
          : `Hi ${shop.name}, I would like to visit your store. When can I come?`,
      )
    : null;

  const showBrand = !(paid && shop.hideBranding);

  const homeContent = (
    <>
      <div className="relative">
        <ShopHeader
          theme={theme}
          name={shop.name}
          logoUrl={shop.logoUrl}
          subtitle={`${type.name}, ${shop.city}`}
          description={shop.description}
          rating={rating}
          ratingCount={shop.ratingCount}
          coverUrl={shop.shopPhotoUrls[0] ?? null}
        />
        {/* Phones have no top navbar, so the way to the Apnacatalog home page sits in the header.
            Top right: some themes put the business's own logo top left. */}
        {showBrand && (
          <Link
            href="/business"
            aria-label={`More businesses on ${SITE_NAME}`}
            className="no-print absolute top-3 right-3 z-20 rounded-[9px] shadow-md ring-2 ring-white/80 sm:hidden"
          >
            <LogoMark className="block size-8" />
          </Link>
        )}
      </div>
      <div className="mx-auto w-full max-w-screen-2xl px-4 pb-10 sm:px-6">
        <div
          data-part="actions"
          className={cx(
            "relative z-10 flex flex-wrap gap-2 whitespace-nowrap",
            overlap ? "-mt-5" : "mt-4",
          )}
        >
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: "whatsapp",
              className: cx(action, overlap && "shadow-md"),
            })}
          >
            <img src="/whatsapp-icon.svg" alt="" className="size-4" /> WhatsApp
          </a>
          {visitHref && (
            <a
              href={visitHref}
              target="_blank"
              rel="noopener noreferrer"
              data-part="visit"
              className={buttonVariants({ variant: "outline", className: outline })}
            >
              <Icon name="pin" /> {shop.businessType === "property" ? "Book a site visit" : "Book a visit"}
            </a>
          )}
          <a
            href={`tel:+91${callNumber}`}
            className={buttonVariants({
              variant: "outline",
              className: outline,
            })}
          >
            <Icon name="phone" /> Call
          </a>
          {directions && (
            <a
              href={directions}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                variant: "outline",
                className: outline,
              })}
            >
              <Icon name="pin" /> Directions
            </a>
          )}
          <InstallButton
            name={shop.name}
            className={buttonVariants({ variant: "outline", className: cx(outline, phoneOnly) })}
          />
        </div>

        {(shop.instagram ||
          shop.facebook ||
          shop.youtube ||
          shop.businessHours) && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {shop.businessHours && <OpenHours hours={shop.businessHours} />}
              {shop.instagram && (
                <a
                  href={shop.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-(--t-muted) hover:text-(--t-text)"
                  aria-label="Instagram"
                >
                  <svg
                    className="size-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </a>
              )}
              {shop.facebook && (
                <a
                  href={shop.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-(--t-muted) hover:text-(--t-text)"
                  aria-label="Facebook"
                >
                  <svg
                    className="size-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              )}
              {shop.youtube && (
                <a
                  href={shop.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-(--t-muted) hover:text-(--t-text)"
                  aria-label="YouTube"
                >
                  <svg
                    className="size-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        )}

        {shop.lat != null && shop.lng != null && (
          <ShopDistance lat={shop.lat} lng={shop.lng} directions={directions} />
        )}

        <ShopPhotos name={shop.name} urls={shop.shopPhotoUrls} />

        {(shop.address || shop.ownerName || shop.ownerPhotoUrl) && (
          <div data-part="owner" className="t-card mt-4 flex items-center gap-3 p-3">
            {(shop.ownerName || shop.ownerPhotoUrl) && (
              <Avatar
                name={shop.ownerName || shop.name}
                src={shop.ownerPhotoUrl}
                color={accent.primary}
                round
                className="h-12 w-12 text-sm"
              />
            )}
            <div className="min-w-0 text-sm">
              {shop.ownerName && (
                <p className="font-medium text-(--t-text)">
                  {shop.ownerName}{" "}
                  <span className="font-normal text-(--t-muted)">(owner)</span>
                </p>
              )}
              {shop.address && (
                <p className="text-(--t-muted)">{shop.address}</p>
              )}
            </div>
          </div>
        )}

        {isPropertyShop(shop.businessType) && shop.reraNumber && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-(--t-muted)">
            <Icon name="check" className="h-4 w-4 text-(--p)" />
            RERA registration:{" "}
            <span className="font-semibold text-(--t-text)">
              {shop.reraNumber}
            </span>
          </p>
        )}


        {/* Jewellery prices follow the gold rate; say so, as a jeweller would. */}
        {theme.skin === "atelier" && shop.businessType === "jewellery" && (
          <p data-part="note" className="mt-4 text-center text-sm text-(--t-muted) italic">
            Prices change with the gold rate. We confirm the final price on WhatsApp.
          </p>
        )}

        {shop.announcementActive && shop.announcement && (
          <div data-part="offer" className="mt-4 rounded-(--t-radius) bg-(--ps) px-4 py-3 text-center text-sm font-medium text-(--pa)">
            {shop.announcement}
          </div>
        )}

        {itemRows.length > 0 &&
          (() => {
            const newest = [...itemRows]
              .sort(
                (a, b) =>
                  new Date(b.createdAt).getTime() -
                  new Date(a.createdAt).getTime(),
              )
              .slice(0, 6);
            return (
              <NewArrivals
                items={newest.map((item) => ({
                  id: item.id,
                  name: item.name,
                  price: item.price,
                  mrp: item.mrp,
                  salePrice: item.salePrice,
                  clearancePrice: item.clearancePrice,
                  maxPrice: item.maxPrice,
                  options: item.options.map((o) => ({
                    id: o.id,
                    name: o.name,
                    price: o.price,
                    maxPrice: o.maxPrice,
                  })),
                  imageUrl: item.imageUrl,
                  inStock: item.inStock,
                }))}
                shopId={shop.id}
                slug={slug}
              />
            );
          })()}

        <div className="no-print mt-10 text-center">
          <ReportButton shopId={shop.id} what="shop" />
        </div>
      </div>
    </>
  );

  const catalogContent = (
    <div className="mx-auto w-full max-w-screen-2xl flex-1 px-4 pb-10 sm:px-6">
      <div className="mt-4">
        <Catalog
          shop={{
            id: shop.id,
            name: shop.name,
            slug: shop.slug,
            whatsapp: shop.whatsapp,
          }}
          mode={isPropertyShop(shop.businessType) ? "enquiry" : "cart"}
          look={{
            items: theme.items,
            center: !!theme.center,
            chips: theme.chips,
          }}
          items={itemRows}
          categories={cats}
          serverNow={now}
        />
      </div>
    </div>
  );

  const reviewsContent = (
    <div className="mx-auto w-full max-w-screen-2xl flex-1 px-4 pb-10 sm:px-6">
      <section className="mt-6">
        <h2 className="t-head text-xl text-(--t-text)">Customer reviews</h2>
        {reviewRows.length === 0 ? (
          <p className="mt-3 rounded-(--t-radius) border border-dashed border-(--t-border) px-4 py-6 text-center text-sm text-(--t-muted)">
            No reviews yet. Bought from {shop.name}? Ask the shop for its review
            link.
          </p>
        ) : (
          <>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-3xl font-bold">{rating.toFixed(1)}</span>
              <div>
                <Stars value={rating} className="text-lg" />
                <p className="text-xs text-(--t-muted)">
                  {shop.ratingCount}{" "}
                  {shop.ratingCount === 1 ? "review" : "reviews"}
                </p>
              </div>
            </div>
            <ul className="mt-3 space-y-3">
              {reviewRows.map((review) => (
                <li key={review.id} className="t-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-(--t-text)">{review.name}</p>
                    <time className="text-xs text-(--t-muted)">
                      {formatDate(review.updatedAt)}
                    </time>
                  </div>
                  <Stars value={review.rating} className="mt-1 text-sm" />
                  {review.comment && (
                    <p className="mt-1.5 text-sm whitespace-pre-line text-(--t-text) opacity-90">
                      {review.comment}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );

  return (
    <div data-skin={theme.skin} data-mode={theme.dark ? "dark" : "light"} className="t-page flex flex-1 flex-col">
      <OwnerBannerGate slug={slug} />
      <PageViewTracker shopId={shop.id} path={`/${slug}`} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <style>{`${themeCss(":root", theme, accent)}body{background:var(--t-bg)}`}</style>

      <ShopPageTabs
        name={shop.name}
        shopId={shop.id}
        logoUrl={shop.logoUrl}
        accentColor={accent.primary}
        waHref={waHref}
        hasReviews={reviewRows.length > 0}
        showBrand={showBrand}
        initialTab={initialTab}
        homeContent={homeContent}
        catalogContent={catalogContent}
        reviewsContent={reviewsContent}
      />

      {showBrand && (
        // pb-20 on phones keeps it clear of the fixed bottom navbar.
        <footer className="no-print border-t border-(--t-border) bg-(--t-surface) pt-4 pb-20 text-center text-sm text-(--t-muted) sm:pb-4">
          <Link
            href="/business"
            className="mb-2 inline-flex items-center gap-2 rounded-full border border-(--t-border) px-3 py-1.5 font-medium text-(--t-text) hover:bg-(--ps)"
          >
            <LogoMark className="size-5" /> Browse more businesses on {SITE_NAME}
          </Link>
          <p>
            Catalog made with{" "}
            <Link
              href="/"
              className="font-semibold text-(--t-text) hover:underline"
            >
              {SITE_NAME}
            </Link>
            .{" "}
            <Link href="/login" className="underline">
              Create yours free
            </Link>
          </p>
        </footer>
      )}
    </div>
  );
}
