import { notFound } from "next/navigation";
import { getShopPage } from "@/lib/shop-data";
import { ShopView } from "./ShopView";
import { shopMetadata, shopViewport } from "./shop-page";

/**
 * Cached as static HTML, built on the first visit and rebuilt when the business changes
 * (refreshShopPage) or after an hour. Nothing here may depend on the visitor: links with ?tab=
 * or ?theme= are sent to ./view by src/proxy.ts.
 */
export const revalidate = 3600;

/** No pages built ahead: each business page is built on its first visit, then cached. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[slug]">) {
  return shopMetadata((await params).slug);
}

export async function generateViewport({ params }: PageProps<"/[slug]">) {
  return shopViewport((await params).slug);
}

export default async function ShopPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const data = await getShopPage(slug);
  if (!data) notFound();
  return <ShopView data={data} initialTab="home" themed={data.shop} />;
}
