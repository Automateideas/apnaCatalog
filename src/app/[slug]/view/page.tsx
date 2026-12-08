import { notFound } from "next/navigation";
import { getShopPage } from "@/lib/shop-data";
import { ShopView } from "../ShopView";
import { previewTheme, shopMetadata, shopViewport, tabFrom } from "../shop-page";

/**
 * The business page for links with ?tab= or ?theme=. src/proxy.ts sends those here (the address
 * bar keeps /[slug]?tab=…), because they render per request while /[slug] is cached.
 */
export async function generateMetadata({ params }: PageProps<"/[slug]/view">) {
  return shopMetadata((await params).slug);
}

export async function generateViewport({ params }: PageProps<"/[slug]/view">) {
  return shopViewport((await params).slug);
}

export default async function ShopTabPage({ params, searchParams }: PageProps<"/[slug]/view">) {
  const { slug } = await params;
  const data = await getShopPage(slug);
  if (!data) notFound();
  const q = await searchParams;
  return <ShopView data={data} initialTab={tabFrom(q)} themed={await previewTheme(data.shop, q)} />;
}
