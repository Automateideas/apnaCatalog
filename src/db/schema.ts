import { sql } from "drizzle-orm";
import { user } from "./auth-schema";
import type { ItemDetail, ItemOption } from "@/lib/item-options";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

export type BusinessHour = {
  day: string;
  open: string;
  close: string;
  closed: boolean;
};

export type OrderLine = {
  itemId: string;
  name: string;
  unit: string | null;
  qty: number;
  /** Price of one unit, in paise. */
  price: number;
  /** The chosen option, e.g. "Dry clean". */
  option?: string | null;
  /** Top of a price range for one unit, in paise; the shop confirms the final price. */
  maxPrice?: number | null;
};

export const shops = pgTable(
  "shops",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Supabase Auth user id. One shop per owner. */
    ownerId: uuid("owner_id").notNull(),
    ownerEmail: text("owner_email"),
    /** Google email the shop will move to when that account next logs in. Lowercase. */
    pendingOwnerEmail: text("pending_owner_email"),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    businessType: text("business_type").notNull(),
    description: text("description"),
    state: text("state"),
    city: text("city").notNull(),
    citySlug: text("city_slug").notNull(),
    address: text("address"),
    /** 10-digit Indian mobile numbers. */
    phone: text("phone"),
    whatsapp: text("whatsapp").notNull(),
    logoUrl: text("logo_url"),
    ownerName: text("owner_name"),
    ownerPhotoUrl: text("owner_photo_url"),
    /** Property dealers: RERA registration number, shown on the shop page. */
    reraNumber: text("rera_number"),
    /** Photos of the shop itself (front, inside), so customers know they found the right place. At most MAX_SHOP_PHOTOS. */
    shopPhotoUrls: text("shop_photo_urls")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    lat: doublePrecision("lat"),
    lng: doublePrecision("lng"),
    mapsUrl: text("maps_url"),
    /** Old layout choice. Still written so older app versions keep working; themes replaced it. */
    layout: text("layout").notNull(),
    /** Colour id within the theme ("accent"). Unknown ids fall back to the theme's first colour. */
    palette: text("palette").notNull(),
    /** Chosen theme id. Null means the theme made for the shop's business type. */
    theme: text("theme"),
    /** Custom accent colour chosen via the colour picker. Overrides `palette` when set. */
    customAccent: jsonb("custom_accent").$type<{ primary: string; dark: string; soft: string; on: string }>(),
    hideBranding: boolean("hide_branding").notNull().default(false),
    plan: text("plan").notNull().default("free"),
    planExpiresAt: timestamp("plan_expires_at", { withTimezone: true }),
    /** The shop whose invite link this shop's owner joined through. */
    invitedBy: uuid("invited_by").references((): AnyPgColumn => shops.id, {
      onDelete: "set null",
    }),
    /** When the inviter got their free month for this shop. Set once, on this shop's first paid plan. */
    inviteRewardedAt: timestamp("invite_rewarded_at", { withTimezone: true }),
    /**
     * When the inviter got its bonus items for this shop. Set once, when this shop first becomes
     * a real shop (listed on the home page); see rewardInviterItems.
     */
    inviteItemsGivenAt: timestamp("invite_items_given_at", { withTimezone: true }),
    /** Extra items this shop may add on top of its plan, earned by inviting sellers. Never taken back. */
    bonusItems: integer("bonus_items").notNull().default(0),
    isHidden: boolean("is_hidden").notNull().default(false),
    /** Secret in the review link the shopkeeper shares with customers. */
    reviewToken: text("review_token").notNull(),
    ratingSum: integer("rating_sum").notNull().default(0),
    ratingCount: integer("rating_count").notNull().default(0),
    itemCount: integer("item_count").notNull().default(0),
    photoCount: integer("photo_count").notNull().default(0),
    instagram: text("instagram"),
    facebook: text("facebook"),
    youtube: text("youtube"),
    businessHours: jsonb("business_hours").$type<BusinessHour[]>(),
    announcement: text("announcement"),
    announcementActive: boolean("announcement_active").notNull().default(false),
    /** Owner's own text above and below the item list in the order message sent to customers. */
    orderMsgHeader: text("order_msg_header"),
    orderMsgFooter: text("order_msg_footer"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("shops_slug_key").on(t.slug),
    uniqueIndex("shops_owner_key").on(t.ownerId),
    index("shops_city_idx").on(t.citySlug),
    index("shops_type_idx").on(t.businessType),
    index("shops_invited_by_idx").on(t.invitedBy),
  ],
);

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    /** Null for a category, set for a subcategory. Only two levels. */
    parentId: uuid("parent_id").references((): AnyPgColumn => categories.id, {
      onDelete: "cascade",
    }),
    name: text("name").notNull(),
    sort: integer("sort").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("categories_shop_idx").on(t.shopId)],
);

export const items = pgTable(
  "items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    description: text("description"),
    /** Selling price in paise. */
    price: integer("price").notNull(),
    /** Optional MRP in paise, shown struck through. */
    mrp: integer("mrp"),
    /** Optional top of a price range in paise ("₹200 – ₹500"); the shop confirms the final price. */
    maxPrice: integer("max_price"),
    /** Choices with their own price, e.g. "Dry clean" and "Steam press". `price` is then the lowest. */
    options: jsonb("options").$type<ItemOption[]>().notNull().default([]),
    unit: text("unit"),
    /** The main photo: always the first of imageUrls. Kept as its own column for lists and counts. */
    imageUrl: text("image_url"),
    /** All photos of the item, main photo first. At most MAX_ITEM_PHOTOS. */
    imageUrls: text("image_urls")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    inStock: boolean("in_stock").notNull().default(true),
    /** Property listings: "sale" or "rent". Null for ordinary items. */
    listing: text("listing"),
    /** Discounted / clearance price in paise. When set, shown instead of `price` and the item appears in the "Discounted" section. */
    salePrice: integer("sale_price"),
    /** Clearance price in paise, for old stock the shop wants gone. Beats salePrice; listed in "Clearance" on the home page. */
    clearancePrice: integer("clearance_price"),
    /** Instagram reel or YouTube Short of the item, stored as a clean link (see lib/video). */
    videoUrl: text("video_url"),
    /** Facts shown as a list, e.g. BHK, area, furnishing (property listings). */
    details: jsonb("details").$type<ItemDetail[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("items_shop_idx").on(t.shopId),
    // The home page "Clearance" row reads only these items, newest first.
    index("items_clearance_idx").on(t.updatedAt.desc()).where(sql`${t.clearancePrice} IS NOT NULL`),
  ],
);

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    /** sha256 of the token kept in the reviewer's browser; needed to edit. */
    editTokenHash: text("edit_token_hash").notNull(),
    isHidden: boolean("is_hidden").notNull().default(false),
    isReported: boolean("is_reported").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("reviews_shop_phone_key").on(t.shopId, t.phone)],
);

export const orders = pgTable(
  "orders",
  {
    /** Short random code used in the order link. */
    id: text("id").primaryKey(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    customerName: text("customer_name"),
    customerPhone: text("customer_phone"),
    note: text("note"),
    status: text("status").notNull().default("pending"),
    shopNote: text("shop_note"),
    lines: jsonb("lines").$type<OrderLine[]>().notNull(),
    /** Total in paise. */
    total: integer("total").notNull(),
    /** Hashed network address of the sender; only used to limit spam orders. */
    clientHash: text("client_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("orders_shop_idx").on(t.shopId, t.createdAt)],
);

/**
 * Employees of a business. They log in with their own Google account and may manage only items
 * and orders. Matched by the Google-verified email, so they can be added before they first log in.
 */
export const shopMembers = pgTable(
  "shop_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    /** Lowercase Google email. One business per employee email. */
    email: text("email").notNull(),
    role: text("role").notNull().default("staff"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("shop_members_email_key").on(t.email), index("shop_members_shop_idx").on(t.shopId)],
);

export type Shop = typeof shops.$inferSelect;
export type ShopMember = typeof shopMembers.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Item = typeof items.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Order = typeof orders.$inferSelect;

// Login accounts and sessions (Better Auth).
export * from "./auth-schema";

/** A visitor's report about a shop or one of its items (nudity, scam, illegal goods...). */
export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    /** Set when one item was reported; null for the whole shop. */
    itemId: uuid("item_id").references(() => items.id, { onDelete: "set null" }),
    reason: text("reason").notNull(),
    details: text("details"),
    /** Optional phone or email of the reporter. Shown to the Apnacatalog team only. */
    contact: text("contact"),
    /** Hashed network address; only used to limit spam reports. */
    clientHash: text("client_hash"),
    /** When the shop owner opened their notifications after this report. */
    seenByShopAt: timestamp("seen_by_shop_at", { withTimezone: true }),
    /** When the Apnacatalog team closed it. */
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("reports_shop_idx").on(t.shopId), index("reports_open_idx").on(t.resolvedAt)],
);

export type Report = typeof reports.$inferSelect;

export const pageViews = pgTable(
  "page_views",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shopId: uuid("shop_id")
      .notNull()
      .references(() => shops.id, { onDelete: "cascade" }),
    path: text("path").notNull(),
    referrer: text("referrer"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("page_views_shop_idx").on(t.shopId, t.createdAt)],
);

export type PageView = typeof pageViews.$inferSelect;

/** A browser that agreed to get push notifications for a login (Web Push). */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("push_subscriptions_user_idx").on(t.userId)],
);
