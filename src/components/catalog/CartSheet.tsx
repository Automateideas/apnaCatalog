"use client";

import type { ReactNode } from "react";
import type { ItemOption } from "@/lib/item-options";
import { formatPriceRange } from "@/lib/item-options";
import { Icon } from "@/components/Icon";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { CatalogItem } from "./Catalog";

export type CartLine = {
  key: string;
  item: CatalogItem;
  option: ItemOption | null;
  qty: number;
  unitPrice: number;
  unitMax: number;
};

/** The cart and order form. Loaded only when a customer opens the cart. */
export default function CartSheet({
  shopName,
  lines,
  total,
  max,
  qtyControl,
  name,
  setName,
  phone,
  setPhone,
  note,
  setNote,
  error,
  sending,
  onSend,
  onClose,
}: {
  shopName: string;
  lines: CartLine[];
  total: number;
  max: number;
  qtyControl: (key: string, label: string, compact?: boolean) => ReactNode;
  name: string;
  setName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  note: string;
  setNote: (v: string) => void;
  error: string | null;
  sending: boolean;
  onSend: () => void;
  onClose: () => void;
}) {
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="t-page mx-auto max-h-[90dvh] w-full max-w-lg gap-0 rounded-t-2xl bg-(--t-surface) p-0 text-base"
      >
        <div className="flex items-center justify-between border-b border-(--t-border) px-5 py-3">
          <SheetTitle className="t-head text-lg text-(--t-text)">Your cart</SheetTitle>
          <SheetClose
            render={<Button variant="ghost" size="icon" className="text-(--t-muted)" aria-label="Close cart" />}
          >
            <Icon name="x" />
          </SheetClose>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {lines.length === 0 && <p className="py-6 text-center text-(--t-muted)">Your cart is empty</p>}
          <ul className="divide-y divide-(--t-border)">
            {lines.map(({ key, item, option, qty, unitPrice, unitMax }) => (
              <li key={key} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-(--t-text)">
                    {item.name}
                    {option && <span className="text-(--t-muted)"> ({option.name})</span>}
                  </p>
                  <p className="text-xs text-(--t-muted)">
                    {formatPriceRange(unitPrice, unitMax)} × {qty} ={" "}
                    <span className="font-semibold text-(--t-text)">
                      {formatPriceRange(unitPrice * qty, unitMax * qty)}
                    </span>
                  </p>
                </div>
                {qtyControl(key, option ? `${item.name} (${option.name})` : item.name, true)}
              </li>
            ))}
          </ul>

          {lines.length > 0 && (
            <div className="mt-3 space-y-3">
              <div>
                <Label htmlFor="cart-name">Your name</Label>
                <Input
                  id="cart-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={60}
                  autoComplete="name"
                />
              </div>
              <div>
                <Label htmlFor="cart-phone">Mobile number</Label>
                <Input
                  id="cart-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={10}
                  pattern="\d{10}"
                  autoComplete="tel"
                  placeholder="9876543210"
                />
              </div>
              <div>
                <Label htmlFor="cart-note">Note (optional)</Label>
                <Textarea
                  id="cart-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={300}
                  placeholder="Colour, size, delivery address..."
                />
              </div>
            </div>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-(--t-border) px-5 py-4">
            {error && (
              <Alert variant="destructive" className="mb-3">
                {error}
              </Alert>
            )}
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-(--t-muted)">Total</span>
              <span className="text-xl font-bold">{formatPriceRange(total, max)}</span>
            </div>
            <Button type="button" onClick={onSend} disabled={sending} variant="whatsapp" className="w-full text-base">
              {sending ? "Opening WhatsApp..." : "Send order on WhatsApp"}
            </Button>
            <p className="mt-2 text-center text-xs text-(--t-muted)">
              No payment now. {shopName} will confirm the final price and availability on WhatsApp.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
