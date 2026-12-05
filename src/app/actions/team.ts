"use server";

import { revalidatePath } from "next/cache";
import { and, count, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { shopMembers, shops } from "@/db/schema";
import { getShopByOwner, requireUser } from "@/lib/auth";
import type { ActionResult } from "@/lib/utils";

/** Most employees one business can add. */
const MAX_STAFF = 10;

const emailSchema = z.email().max(200);

/** Owner only: the owner's own business, or null for anyone else (employees included). */
async function ownShop() {
  const user = await requireUser();
  const shop = await getShopByOwner(user.id);
  return { user, shop };
}

function isUniqueViolation(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code;
  const causeCode = (error as { cause?: { code?: string } } | null)?.cause?.code;
  return code === "23505" || causeCode === "23505";
}

/** Adds an employee by their Google email. They get items and orders, nothing else. */
export async function addStaff(rawEmail: string): Promise<ActionResult> {
  const { user, shop } = await ownShop();
  if (!shop) return { ok: false, error: "Only the business owner can add employees." };

  const email = String(rawEmail ?? "").trim().toLowerCase();
  if (!emailSchema.safeParse(email).success) return { ok: false, error: "Enter a valid Gmail address." };
  if (email === user.email?.toLowerCase() || email === shop.ownerEmail?.toLowerCase()) {
    return { ok: false, error: "This is your own email. Add your employee's Gmail." };
  }

  // A login that owns a business always opens its own business, so it cannot also be staff.
  const [owner] = await db
    .select({ id: shops.id })
    .from(shops)
    .where(sql`lower(${shops.ownerEmail}) = ${email}`)
    .limit(1);
  if (owner) return { ok: false, error: "This email already has its own business on Apnacatalog." };

  const [{ total }] = await db.select({ total: count() }).from(shopMembers).where(eq(shopMembers.shopId, shop.id));
  if (total >= MAX_STAFF) return { ok: false, error: `A business can have at most ${MAX_STAFF} employees.` };

  try {
    await db.insert(shopMembers).values({ shopId: shop.id, email });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, error: "This email is already an employee of a business. Ask them to use another Gmail." };
    }
    throw error;
  }
  revalidatePath("/dashboard/team");
  return { ok: true };
}

/** Removes an employee. Their access ends at once. */
export async function removeStaff(id: string): Promise<ActionResult> {
  const { shop } = await ownShop();
  if (!shop) return { ok: false, error: "Only the business owner can remove employees." };
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Employee not found." };
  await db.delete(shopMembers).where(and(eq(shopMembers.id, id), eq(shopMembers.shopId, shop.id)));
  revalidatePath("/dashboard/team");
  return { ok: true };
}
