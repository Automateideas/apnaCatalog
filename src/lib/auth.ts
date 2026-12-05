import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { eq, getTableColumns } from "drizzle-orm";
import { db } from "@/db";
import { shopMembers, shops, type Shop } from "@/db/schema";
import { headers } from "next/headers";
import { auth, isAuthConfigured } from "@/lib/better-auth";

export type SessionUser = { id: string; email: string | null };

/** The signed-in user, checked against the session in our database. Null when signed out. */
export const getUser = cache(async (): Promise<SessionUser | null> => {
  // Local development only: lets you try the dashboard before setting up Google login.
  // Ignored in production builds.
  if (process.env.NODE_ENV === "development" && process.env.DEV_LOGIN_EMAIL) {
    return { id: "00000000-0000-4000-8000-000000000001", email: process.env.DEV_LOGIN_EMAIL };
  }
  if (!isAuthConfigured()) return null;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  // The email decides admin access and shop transfers, so only trust one Google has verified.
  return { id: session.user.id, email: session.user.emailVerified ? session.user.email : null };
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export const getShopByOwner = cache(async (ownerId: string): Promise<Shop | null> => {
  const [shop] = await db.select().from(shops).where(eq(shops.ownerId, ownerId)).limit(1);
  return shop ?? null;
});

/** The business this login works for as an employee (by its Google-verified email), if any. */
export const getStaffShop = cache(async (email: string | null): Promise<Shop | null> => {
  if (!email) return null;
  const [row] = await db
    .select(getTableColumns(shops))
    .from(shopMembers)
    .innerJoin(shops, eq(shops.id, shopMembers.shopId))
    .where(eq(shopMembers.email, email.toLowerCase()))
    .limit(1);
  return row ?? null;
});

export type ShopRole = "owner" | "staff";

/** The business this login can work on: its own (owner) or the one it is an employee of (staff). */
export const getShopAccess = cache(
  async (user: SessionUser): Promise<{ shop: Shop; role: ShopRole } | null> => {
    const own = await getShopByOwner(user.id);
    if (own) return { shop: own, role: "owner" };
    const staff = await getStaffShop(user.email);
    return staff ? { shop: staff, role: "staff" } : null;
  },
);

/** Pages employees may open too (items, orders): the user, their business and their role. */
export async function requireShopAccess(): Promise<{ user: SessionUser; shop: Shop; role: ShopRole }> {
  const user = await requireUser();
  const access = await getShopAccess(user);
  if (!access) redirect("/dashboard/new");
  return { user, ...access };
}

/**
 * For owner-only dashboard pages: signed-in user plus their own business. Sends new users to
 * onboarding and employees to the items page.
 */
export async function requireShop(): Promise<{ user: SessionUser; shop: Shop }> {
  const { user, shop, role } = await requireShopAccess();
  if (role !== "owner") redirect("/dashboard/items");
  return { user, shop };
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.toLowerCase());
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (!isAdminEmail(user.email)) redirect("/");
  return user;
}
