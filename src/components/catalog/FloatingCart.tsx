"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useStored } from "@/lib/use-stored";
import { formatPrice } from "@/lib/utils";

export function FloatingCart({ shopId, shopSlug }: { shopId: string; shopSlug: string }) {
  const [rawCart] = useStored(`ac-cart-${shopId}`);

  const cartCount = (() => {
    if (!rawCart) return 0;
    try {
      const obj = JSON.parse(rawCart) as Record<string, unknown>;
      return Object.values(obj).reduce<number>(
        (n, v) => n + (typeof v === "number" && v > 0 ? v : 0),
        0,
      );
    } catch {
      return 0;
    }
  })();

  if (cartCount === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-(--t-border) bg-(--t-surface) p-3 shadow-[0_-4px_16px_rgba(0,0,0,0.12)]">
      <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-(--t-muted)">
          <ShoppingBag className="size-4" />
          <span>{cartCount} {cartCount === 1 ? "item" : "items"} in cart</span>
        </div>
        <Link
          href={`/${shopSlug}?tab=catalog`}
          className="t-btn inline-flex items-center gap-1.5 bg-(--p) px-5 py-2 text-sm font-semibold text-(--pt) hover:bg-(--pd)"
        >
          View cart
        </Link>
      </div>
    </div>
  );
}
