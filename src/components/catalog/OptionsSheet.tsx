"use client";

import type { ReactNode } from "react";
import { cartKey, formatPriceRange } from "@/lib/item-options";
import { Icon } from "@/components/Icon";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { CatalogItem } from "./Catalog";

/** Picking an option (size, pack...) of one item. Loaded only when a customer opens it. */
export default function OptionsSheet({
  item,
  qtyControl,
  onClose,
}: {
  item: CatalogItem;
  qtyControl: (key: string, label: string, compact?: boolean) => ReactNode;
  onClose: () => void;
}) {
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="t-page mx-auto max-h-[80dvh] w-full max-w-lg gap-0 rounded-t-2xl bg-(--t-surface) p-0 text-base"
      >
        <div className="flex items-center justify-between border-b border-(--t-border) px-5 py-3">
          <SheetTitle className="t-head truncate text-lg text-(--t-text)">{item.name}</SheetTitle>
          <SheetClose render={<Button variant="ghost" size="icon" className="text-(--t-muted)" aria-label="Close" />}>
            <Icon name="x" />
          </SheetClose>
        </div>
        <ul className="flex-1 divide-y divide-(--t-border) overflow-y-auto px-5">
          {item.options.map((o) => (
            <li key={o.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-(--t-text)">{o.name}</p>
                <p className="text-sm text-(--t-muted)">
                  {formatPriceRange(o.price, o.maxPrice)}
                  {item.unit && ` / ${item.unit}`}
                </p>
              </div>
              {qtyControl(cartKey(item.id, o.id), `${item.name} (${o.name})`, true)}
            </li>
          ))}
        </ul>
        <div className="border-t border-(--t-border) px-5 py-3">
          <Button type="button" onClick={onClose} className="t-btn w-full bg-(--p) text-(--pt) hover:bg-(--pd)">
            Done
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
