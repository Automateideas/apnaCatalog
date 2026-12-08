"use server";

import { getUser } from "@/lib/auth";
import { getShopPage } from "@/lib/shop-data";

/**
 * Whether the visitor owns the business at /[slug]. Asked from the browser because that page is
 * cached HTML. Visitors who are not signed in cost no database work: getUser stops at the
 * missing cookie, and the shop comes from the page cache.
 */
export async function isShopOwner(slug: string): Promise<boolean> {
  if (typeof slug !== "string") return false;
  try {
    const user = await getUser();
    if (!user) return false;
    return (await getShopPage(slug))?.shop.ownerId === user.id;
  } catch {
    return false;
  }
}
