"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Plus } from "lucide-react";
import { useStored } from "@/lib/use-stored";
import { cartKey, payPriceOf } from "@/lib/item-options";
import { cx, formatPrice } from "@/lib/utils";
import { Icon } from "@/components/Icon";

type Item = {
  id: string;
  name: string;
  price: number;
  mrp: number | null;
  salePrice: number | null;
  clearancePrice: number | null;
  maxPrice: number | null;
  options: { id: string; name: string; price: number; maxPrice: number | null }[];
  imageUrl: string | null;
  inStock: boolean;
};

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

export function NewArrivals({
  items,
  shopId,
  slug,
}: {
  items: Item[];
  shopId: string;
  slug: string;
}) {
  const [rawCart, setRawCart] = useStored(`ac-cart-${shopId}`);
  const [rawFavs, setRawFavs] = useStored(`ac-favs-${shopId}`);

  const cart = parseCart(rawCart);

  const favs: Set<string> = (() => {
    if (!rawFavs) return new Set();
    try {
      return new Set(JSON.parse(rawFavs) as string[]);
    } catch {
      return new Set();
    }
  })();

  const addToCart = (item: Item) => {
    const key = cartKey(item.id);
    const next = { ...parseCart(rawCart) };
    next[key] = (next[key] ?? 0) + 1;
    setRawCart(JSON.stringify(next));
  };

  const toggleFav = (id: string) => {
    const next = new Set(favs);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setRawFavs(next.size ? JSON.stringify([...next]) : null);
  };

  if (items.length === 0) return null;

  return (
    <section className="mt-6">
      <h2 data-part="section-title" className="t-head text-lg text-(--t-text)">New arrivals</h2>
      <div data-part="items" data-layout="grid" className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => {
          const hasOptions = item.options.length > 0;
          const key = cartKey(item.id);
          const qty = hasOptions ? 0 : (cart[key] ?? 0);

          return (
            <div
              key={item.id}
              data-part="item"
              className="t-card group relative overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
            >
              {/* Wishlist heart */}
              <button
                type="button"
                onClick={() => toggleFav(item.id)}
                aria-label={favs.has(item.id) ? "Remove from favorites" : "Add to favorites"}
                className={cx(
                  "absolute top-2 right-2 z-10 flex size-7 items-center justify-center rounded-full shadow-md transition-all",
                  favs.has(item.id)
                    ? "bg-white text-red-500"
                    : "bg-white/80 text-slate-400 opacity-0 group-hover:opacity-100",
                )}
              >
                <Heart className={cx("size-3.5", favs.has(item.id) && "fill-red-500")} />
              </button>

              <Link href={`/${slug}/i/${item.id}`}>
                <div data-part="item-photo" className="relative aspect-square bg-(--ps)">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="(max-width:640px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-(--pa) opacity-70">
                      <Icon name="bag" className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="line-clamp-1 text-sm font-medium text-(--t-text)">{item.name}</p>
                  <p data-part="price" className="mt-0.5 text-sm font-semibold" style={{ color: "var(--pa)" }}>
                    {formatPrice(payPriceOf(item))}
                    {item.mrp && item.mrp > item.price && (
                      <span className="ml-1.5 text-xs font-normal text-(--t-muted) line-through">
                        {formatPrice(item.mrp)}
                      </span>
                    )}
                  </p>
                </div>
              </Link>

              {/* Add to cart */}
              {item.inStock && (
                <div className="px-2.5 pb-2.5">
                  {hasOptions ? (
                    <Link
                      href={`/${slug}/i/${item.id}`}
                      className="t-btn flex w-full items-center justify-center gap-1 border border-(--pa) py-1.5 text-sm font-semibold text-(--pa) hover:bg-(--ps)"
                    >
                      <Plus className="size-3.5" /> Choose & Add
                    </Link>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className="t-btn flex w-full items-center justify-center gap-1 border border-(--pa) py-1.5 text-sm font-semibold text-(--pa) hover:bg-(--ps)"
                    >
                      <Plus className="size-3.5" /> Add
                    </button>
                  ) : (
                    <div className="t-btn flex w-full items-center justify-between bg-(--p) text-(--pt)">
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...parseCart(rawCart) };
                          if (qty <= 1) delete next[key];
                          else next[key] = qty - 1;
                          setRawCart(Object.keys(next).length ? JSON.stringify(next) : null);
                        }}
                        className="h-8 w-8 text-lg font-bold"
                      >
                        −
                      </button>
                      <span className="min-w-6 text-center text-sm font-semibold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="h-8 w-8 text-lg font-bold"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
