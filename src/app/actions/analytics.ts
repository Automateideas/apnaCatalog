"use server";

import { after } from "next/server";
import { inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { pageViews, shops } from "@/db/schema";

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

/**
 * Visits are collected per server instance and written together, so a crowd of visitors costs
 * one insert every couple of seconds instead of one database call per visit. A few buffered
 * visits can be lost if the instance stops, which is fine for visit counts.
 */
const FLUSH_AFTER_MS = 2000;
const MAX_BATCH = 500;

type PendingView = typeof pageViews.$inferInsert;
const pending: PendingView[] = [];
let flushScheduled = false;

async function writeBatch(batch: PendingView[]) {
  try {
    // An unknown shop id would fail the whole insert, so only real shops are kept.
    const ids = [...new Set(batch.map((v) => v.shopId))];
    const known = new Set(
      (await db.select({ id: shops.id }).from(shops).where(inArray(shops.id, ids))).map((r) => r.id),
    );
    const rows = batch.filter((v) => known.has(v.shopId));
    if (rows.length > 0) await db.insert(pageViews).values(rows);
  } catch (error) {
    // Analytics must never break the page.
    console.error("Page views not saved", batch.length, error);
  }
}

async function flush() {
  flushScheduled = false;
  while (pending.length > 0) await writeBatch(pending.splice(0, MAX_BATCH));
}

function scheduleFlush() {
  if (flushScheduled) return;
  flushScheduled = true;
  // Keeps this invocation alive until the batch is written.
  after(() => new Promise<void>((resolve) => setTimeout(() => void flush().then(resolve), FLUSH_AFTER_MS)));
}

export async function recordPageView(shopId: string, path: string, referrer: string | null) {
  const parsed = input.safeParse({ shopId, path, referrer });
  if (!parsed.success) return;
  pending.push({
    shopId: parsed.data.shopId,
    path: parsed.data.path,
    referrer: referrerHost(parsed.data.referrer),
  });
  if (pending.length >= MAX_BATCH) await writeBatch(pending.splice(0, MAX_BATCH));
  else scheduleFlush();
}
