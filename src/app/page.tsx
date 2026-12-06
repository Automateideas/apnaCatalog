import Link from "next/link";
import {
  ArrowRight,
  Bell,
  MessageCircle,
  Palette,
  QrCode,
  Smartphone,
  Users,
} from "lucide-react";
import { isDbConfigured } from "@/db";
import { HeroPhone } from "@/components/HeroPhone";
import { ShopList } from "@/components/ShopList";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getUser } from "@/lib/auth";
import { BUSINESS_TYPES, FREE_ITEM_LIMIT, PLANS } from "@/lib/catalog-config";
import { cachedShops } from "@/lib/directory";
import { buttonVariants } from "@/components/ui/button";
import { SITE_NAME } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Businesses shown on the home page; the full list is on /business. */
const SHOWCASE = 6;

const STEPS = [
  ["Add your items", "Name, price and a photo, all from your phone."],
  ["Share your link", "On WhatsApp, or print the QR code for your counter."],
  [
    "Get orders on WhatsApp",
    "Customers pick items and the order lands in your chat.",
  ],
] as const;

const FEATURES = [
  {
    icon: MessageCircle,
    title: "Orders on WhatsApp",
    text: "Each order arrives as a message with the items, quantities and total.",
  },
  {
    icon: QrCode,
    title: "QR code for your counter",
    text: "Print it once. Customers scan it and see everything you sell.",
  },
  {
    icon: Palette,
    title: "A look that fits your business",
    text: "Themes made for sweet shops, kirana, fashion, electricals and more.",
  },
  {
    icon: Smartphone,
    title: "Works like an app",
    text: "Customers can add your catalog to their home screen. Nothing to download.",
  },
  {
    icon: Users,
    title: "Your staff can help",
    text: "Add employees by their Gmail. They see items and orders, nothing else.",
  },
  {
    icon: Bell,
    title: "Order alerts",
    text: "A notification on your phone when a new order comes in.",
  },
] as const;

const FAQ = [
  [
    "Do my customers need to download an app?",
    "No. Your catalog opens in any phone browser from the link or the QR code.",
  ],
  [
    "Is it really free?",
    `Yes, for up to ${FREE_ITEM_LIMIT} items, with no time limit. Paid plans start at ₹${PLANS.starter.priceMonthly} a month when you need more items or photos.`,
  ],
  [
    "How do orders reach me?",
    "The customer picks items and taps Order on WhatsApp. You get a WhatsApp message with the list and the total, and the order is saved in your dashboard.",
  ],
  [
    `Can I remove the ${SITE_NAME} name from my page?`,
    "Yes, on any paid plan your page shows only your business.",
  ],
] as const;

// Old directory links (/?city=…) are sent to /business by src/proxy.ts.
export default async function HomePage() {
  const userPromise = getUser();
  let showcase: Awaited<ReturnType<typeof cachedShops>>["shops"] = [];
  if (isDbConfigured()) {
    try {
      // Same cache entry as the first page of /business, so this costs no extra query.
      const data = await cachedShops({ city: "", type: "", q: "", page: 1 });
      showcase = data.shops.slice(0, SHOWCASE);
    } catch (error) {
      // The row is extra; the page still shows without it.
      console.error("Home page could not load businesses", error);
    }
  }
  const user = await userPromise;
  const start = user
    ? { href: "/dashboard", label: "Go to your dashboard" }
    : { href: "/login", label: "Add your business free" };

  const typeNames = BUSINESS_TYPES.filter((t) => t.id !== "other")
    .slice(0, 6)
    .map((t) => t.name.toLowerCase());

  return (
    <>
      <SiteHeader signedIn={Boolean(user)} />

      <section>
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pt-8 pb-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:pt-14 lg:pb-16">
          <div>
            <h1 className="max-w-[16ch] text-[2.6rem] font-bold text-balance text-ink sm:text-6xl lg:text-7xl dark:text-slate-100">
              Your catalog online. Orders on WhatsApp.
            </h1>
            <p className="mt-4 max-w-[40ch] text-lg text-muted-foreground lg:text-xl">
              Add your items and prices from your phone and share one link.
              Customers pick what they want and the order comes to your
              WhatsApp.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={start.href} className={buttonVariants({ size: "lg" })}>
                {start.label}
              </Link>
              <Link
                href="/business"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                See businesses on it
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Free for up to {FREE_ITEM_LIMIT} items. Ready in 2 minutes.
            </p>
          </div>

          <HeroPhone />
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-6 sm:px-6">
        <section
          id="how-it-works"
          aria-labelledby="how-heading"
          className="grid scroll-mt-20 gap-10 rounded-[2rem] bg-surface px-5 py-10 sm:px-10 lg:grid-cols-2 lg:px-14 lg:py-16"
        >
          <div>
            <h2
              id="how-heading"
              className="text-4xl font-bold text-ink lg:text-6xl dark:text-slate-100"
            >
              Your business, online in 2 minutes.
            </h2>
            <p className="mt-4 max-w-[36ch] text-lg text-muted-foreground">
              Made for {typeNames.slice(0, -1).join(", ")} and{" "}
              {typeNames.at(-1)} businesses, and many more.
            </p>
          </div>
          {/* A real sequence, so the steps are numbered. */}
          <ol className="grid content-start gap-3">
            {STEPS.map(([title, text], i) => (
              <li
                key={title}
                className="flex items-start gap-4 rounded-2xl bg-card p-5"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-bold text-ink dark:text-slate-100">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="features-heading" className="mt-16">
          <h2
            id="features-heading"
            className="text-3xl font-bold text-ink sm:text-4xl dark:text-slate-100"
          >
            What you get
          </h2>
          <ul className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand dark:bg-card">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold text-ink dark:text-slate-100">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {showcase.length > 0 && (
          <section aria-labelledby="showcase-heading" className="mt-16">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="showcase-heading"
                className="text-3xl font-bold text-ink sm:text-4xl dark:text-slate-100"
              >
                Businesses already on it
              </h2>
              <Link
                href="/business"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand hover:underline"
              >
                See all <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
            <ShopList shops={showcase} className="mt-4" />
          </section>
        )}

        <section
          aria-labelledby="pricing-heading"
          className="mt-16 grid gap-6 rounded-[2rem] bg-surface px-5 py-10 sm:px-10 lg:grid-cols-[1fr_auto] lg:items-center lg:px-14"
        >
          <div>
            <h2
              id="pricing-heading"
              className="text-3xl font-bold text-ink sm:text-4xl dark:text-slate-100"
            >
              Start free. Pay only when you grow.
            </h2>
            <p className="mt-3 max-w-[48ch] text-lg text-muted-foreground">
              Free for up to {FREE_ITEM_LIMIT} items. Paid plans from ₹
              {PLANS.starter.priceMonthly} a month for more items, more photos
              and your page without the {SITE_NAME} name.
            </p>
          </div>
          <Link
            href="/pricing"
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            See pricing
          </Link>
        </section>

        <section aria-labelledby="faq-heading" className="mt-16">
          <h2
            id="faq-heading"
            className="text-3xl font-bold text-ink sm:text-4xl dark:text-slate-100"
          >
            Questions
          </h2>
          <div className="mt-4 divide-y divide-border border-y border-border">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-ink dark:text-slate-100">
                  {q}
                  <span
                    aria-hidden="true"
                    className="text-2xl leading-none text-muted-foreground transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 max-w-[65ch] text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-[2rem] bg-brand px-5 py-12 text-center text-white sm:px-10">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Put your business online today.
          </h2>
          <p className="mx-auto mt-3 max-w-[40ch] text-lg text-white/85">
            It takes 2 minutes and it&apos;s free to start.
          </p>
          <Link
            href={start.href}
            className={buttonVariants({
              size: "lg",
              variant: "outline",
              className: "mt-6 border-0 bg-white text-brand hover:bg-white/90",
            })}
          >
            {start.label}
          </Link>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
