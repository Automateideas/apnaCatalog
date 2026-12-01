"use server";

import { z } from "zod";
import { db } from "@/db";
import { pageViews } from "@/db/schema";

const input = z.object({
  shopId: z.uuid(),
  path: z.string().max(200),
  referrer: z.string().max(2000).nullable(),
});

/** Only the referring site's host is kept (the privacy policy promises no more). */
function referrerHost(referrer: string | null): string | null {
  if (!referrer) return null;
  try {
    return new URL(referrer).hostname.slice(0, 100) || null;
  } catch {
    return null;
  }
}

export async function recordPageView(shopId: string, path: string, referrer: string | null) {
  const parsed = input.safeParse({ shopId, path, referrer });
  if (!parsed.success) return;
  try {
    await db.insert(pageViews).values({
      shopId: parsed.data.shopId,
      path: parsed.data.path,
      referrer: referrerHost(parsed.data.referrer),
    });
  } catch {
    // Analytics must never break the page.
  }
}
