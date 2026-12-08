import { formatPrice } from "@/lib/utils";

/**
 * One choice inside an item, for example "Dry clean" or "Steam press" for a shirt, or "500 g"
 * for a sweet. Prices are in paise. `maxPrice` makes the price a range ("₹200 – ₹500"),
 * for work whose final price the shop sets after seeing it.
 */
export type ItemOption = { id: string; name: string; price: number; maxPrice: number | null };

export const MAX_ITEM_OPTIONS = 8;

/** "₹200" or "₹200 – ₹500". */
export function formatPriceRange(price: number, maxPrice: number | null | undefined): string {
  return maxPrice && maxPrice > price ? `${formatPrice(price)} – ${formatPrice(maxPrice)}` : formatPrice(price);
}

/** The lowest and highest price an item can cost, across its options. */
export function itemPriceSpan(item: { price: number; maxPrice: number | null; options: ItemOption[] }) {
  if (item.options.length === 0) return { min: item.price, max: Math.max(item.price, item.maxPrice ?? 0) };
  return {
    min: Math.min(...item.options.map((o) => o.price)),
    max: Math.max(...item.options.map((o) => Math.max(o.price, o.maxPrice ?? 0))),
  };
}

type Priced = {
  price: number;
  salePrice?: number | null;
  clearancePrice?: number | null;
  options: ItemOption[];
};

const below = (deal: number | null | undefined, item: Priced) =>
  deal != null && deal > 0 && deal < item.price && item.options.length === 0 ? deal : null;

/** Clearance price in effect (old stock the shop wants gone), or null. */
export const clearancePriceOf = (item: Priced) => below(item.clearancePrice, item);

/** Discounted (sale) price in effect, or null. */
export const salePriceOf = (item: Priced) => below(item.salePrice, item);

/** The reduced price a customer pays: clearance first, then sale. Null when the item has neither. */
export const dealPriceOf = (item: Priced) => clearancePriceOf(item) ?? salePriceOf(item);

/** The price a customer pays for one unit of an item without options. */
export const payPriceOf = (item: Priced) => dealPriceOf(item) ?? item.price;

/** "30" for 30% off the regular price, or null when there is no deal. */
export const dealPercentOf = (item: Priced) => {
  const deal = dealPriceOf(item);
  return deal == null ? null : Math.round(((item.price - deal) / item.price) * 100);
};

/** Cart key of an item, or of one option of it. */
export const cartKey = (itemId: string, optionId?: string | null) => (optionId ? `${itemId}:${optionId}` : itemId);
export const parseCartKey = (key: string) => {
  const [itemId, optionId = null] = key.split(":");
  return { itemId, optionId };
};

/** Top of an order's total when some lines have a price range. */
export const maxTotalOf = (lines: { price: number; maxPrice?: number | null; qty: number }[]) =>
  lines.reduce((sum, l) => sum + (l.maxPrice ?? l.price) * l.qty, 0);

/** One fact about an item, e.g. { label: "Area", value: "1,150 sq ft" }. */
export type ItemDetail = { label: string; value: string };

/**
 * A discount the business gives on a whole order is saved as one extra order line with a negative
 * price, so the order page, the WhatsApp message and the total show it with no extra field.
 */
export const DISCOUNT_ID_PREFIX = "discount-";
export const isDiscountLine = (line: { itemId: string }) => line.itemId.startsWith(DISCOUNT_ID_PREFIX);
