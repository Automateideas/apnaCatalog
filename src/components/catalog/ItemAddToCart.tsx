"use client";

import { useStored } from "@/lib/use-stored";
import { cartKey } from "@/lib/item-options";
import { cx, formatPrice } from "@/lib/utils";

type Option = { id: string; name: string; price: number; maxPrice: number | null };

type Cart = Record<string, number>;

function parseCart(raw: string | null): Cart {
  if (!raw) return {};
  try {
    const v = JSON.parse(raw) as unknown;
    if (!v || typeof v !== "object") return {};
    const cart: Cart = {};
    for (const [id, qty] of Object.entries(v as Record<string, unknown>)) {
      if (typeof qty === "number" && Number.isInteger(qty) && qty > 0 && qty < 1000)
        cart[id] = qty;
    }
    return cart;
  } catch {
    return {};
  }
}

function formatPriceRange(min: number, max: number | null) {
  if (!max || max <= min) return formatPrice(min);
  return `${formatPrice(min)} – ${formatPrice(max)}`;
}

export function ItemAddToCart({
  itemId,
  itemName,
  shopId,
  shopSlug,
  shopName,
  options,
  inStock,
}: {
  itemId: string;
  itemName: string;
  shopId: string;
  shopSlug: string;
  shopName: string;
  options: Option[];
  inStock: boolean;
}) {
  const [rawCart, setRawCart] = useStored(`ac-cart-${shopId}`);
  const cart = parseCart(rawCart);

  const setQty = (key: string, qty: number) => {
    const next = { ...parseCart(rawCart) };
    if (qty <= 0) delete next[key];
    else next[key] = Math.min(qty, 999);
    setRawCart(Object.keys(next).length ? JSON.stringify(next) : null);
  };

  if (!inStock) return null;

  const hasOptions = options.length > 0;

  const stepper = (key: string, label: string) => {
    const qty = cart[key] ?? 0;
    if (qty === 0) {
      return (
        <button
          type="button"
          onClick={() => setQty(key, 1)}
          className="t-btn shrink-0 border border-(--pa) px-4 py-1.5 text-sm font-semibold text-(--pa) hover:bg-(--ps)"
          aria-label={`Add ${label}`}
        >
          Add +
        </button>
      );
    }
    return (
      <div className="t-btn flex shrink-0 items-center bg-(--p) text-(--pt)">
        <button
          type="button"
          onClick={() => setQty(key, qty - 1)}
          className="h-8 w-8 text-lg font-bold"
          aria-label={`Remove one ${label}`}
        >
          −
        </button>
        <span className="min-w-6 text-center text-sm font-semibold">{qty}</span>
        <button
          type="button"
          onClick={() => setQty(key, qty + 1)}
          className="h-8 w-8 text-lg font-bold"
          aria-label={`Add one more ${label}`}
        >
          +
        </button>
      </div>
    );
  };

  if (!hasOptions) {
    const key = cartKey(itemId);
    return (
      <div className="flex items-center justify-center">
        {stepper(key, itemName)}
      </div>
    );
  }

  return (
    <ul className="t-card divide-y divide-(--t-border) text-sm">
      {options.map((o) => {
        const key = cartKey(itemId, o.id);
        return (
          <li key={o.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <div className="min-w-0">
              <span className="text-(--t-text)">{o.name}</span>
              <span className="ml-2 font-semibold text-(--t-text)">
                {formatPriceRange(o.price, o.maxPrice)}
              </span>
            </div>
            {stepper(key, `${itemName} - ${o.name}`)}
          </li>
        );
      })}
    </ul>
  );
}
