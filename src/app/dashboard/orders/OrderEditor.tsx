"use client";

import { useState, useTransition, type FormEvent } from "react";
import { BadgePercent, Plus, Search, Trash2, X, Save } from "lucide-react";
import { toast } from "sonner";
import {
  orderItemChoices,
  updateOrderLines,
  type OrderItemChoice,
} from "@/app/actions/orders";
import { DISCOUNT_ID_PREFIX, formatPriceRange, isDiscountLine } from "@/lib/item-options";
import { formatPrice } from "@/lib/utils";
import type { OrderLine } from "@/db/schema";

/** Items shown at once in the "Add item" search. */
const SHOWN = 8;

const sameLine = (a: Pick<OrderLine, "itemId" | "option">, b: Pick<OrderLine, "itemId" | "option">) =>
  a.itemId === b.itemId && (a.option ?? null) === (b.option ?? null);

/** Price of one unit, typed in rupees. Saves each valid value as paise; a blank or bad value is kept on screen only. */
function PriceInput({ paise, label, onChange }: { paise: number; label: string; onChange: (paise: number) => void }) {
  const [text, setText] = useState(String(paise / 100));
  return (
    <label className="inline-flex items-center rounded border border-slate-300 bg-white px-1 focus-within:border-blue-400">
      <span aria-hidden="true" className="text-xs text-slate-500">₹</span>
      <span className="sr-only">{label}</span>
      <input
        value={text}
        inputMode="decimal"
        onChange={(e) => {
          const value = e.target.value.replace(/[^\d.]/g, "");
          setText(value);
          const rupees = Number(value);
          if (value !== "" && Number.isFinite(rupees) && rupees <= MAX_CUSTOM_RUPEES) onChange(Math.round(rupees * 100));
        }}
        className="w-16 bg-transparent py-0.5 text-sm outline-none"
      />
    </label>
  );
}

/**
 * "Give discount": an amount in rupees or a percent of the items' total. Saved as one discount
 * line with a negative price; giving a new discount replaces the old one.
 */
function GiveDiscount({ subtotal, onGive }: { subtotal: number; onGive: (paise: number, label: string) => void }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"amount" | "percent">("amount");
  const [value, setValue] = useState("");

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-md border border-dashed border-green-400 bg-white px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50"
      >
        <BadgePercent className="size-3.5" /> Give discount
      </button>
    );
  }

  const n = Number(value);
  const paise = kind === "percent" ? Math.round((subtotal * n) / 100) : Math.round(n * 100);
  const valid =
    value.trim() !== "" && Number.isFinite(n) && n > 0 && (kind === "percent" ? n <= 100 : true) && paise <= subtotal;

  const give = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    onGive(paise, kind === "percent" ? `Discount (${n}%)` : "Discount");
    setOpen(false);
    setValue("");
  };

  return (
    <form onSubmit={give} className="w-full space-y-2 rounded-md border border-green-200 bg-white p-2">
      <p className="text-xs font-semibold text-slate-700">Discount on the whole order</p>
      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Discount type" className="flex overflow-hidden rounded border border-slate-300 text-xs">
          {(["amount", "percent"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              onClick={() => setKind(k)}
              className={kind === k ? "bg-green-600 px-2.5 py-1 font-semibold text-white" : "bg-white px-2.5 py-1 text-slate-600"}
            >
              {k === "amount" ? "₹ Amount" : "% Percent"}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-1 rounded border border-slate-300 px-2 focus-within:border-green-500">
          <span className="sr-only">{kind === "amount" ? "Discount in rupees" : "Discount in percent"}</span>
          {kind === "amount" && <span aria-hidden="true" className="text-sm text-slate-500">₹</span>}
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/[^\d.]/g, ""))}
            inputMode="decimal"
            placeholder={kind === "amount" ? "50" : "10"}
            className="min-h-8 w-20 bg-transparent text-sm outline-none"
          />
          {kind === "percent" && <span aria-hidden="true" className="text-sm text-slate-500">%</span>}
        </label>
        {valid && <span className="text-xs text-green-700">− {formatPrice(paise)}</span>}
        {!valid && value.trim() !== "" && (
          <span className="text-xs text-red-600">
            {kind === "percent" && n > 100
              ? "At most 100%."
              : paise > subtotal
                ? "More than the order total."
                : "Enter an amount above 0."}
          </span>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!valid}
          className="rounded-md bg-green-600 px-3 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
        >
          Apply discount
        </button>
      </div>
    </form>
  );
}

/** Highest price of one custom item, in rupees. */
const MAX_CUSTOM_RUPEES = 10_000_000;

/**
 * Something that is not in the catalog (a special request, delivery charge, packing): a name and
 * a price typed in. It gets its own id, so it never matches a catalog item.
 */
function CustomItem({
  initialName,
  onAdd,
  onBack,
}: {
  initialName: string;
  onAdd: (choice: OrderItemChoice) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [rupees, setRupees] = useState("");

  const price = Number(rupees);
  const valid =
    name.trim().length > 0 && rupees.trim() !== "" && Number.isFinite(price) && price >= 0 && price <= MAX_CUSTOM_RUPEES;

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const itemId = `custom-${crypto.randomUUID()}`;
    onAdd({
      key: itemId,
      inStock: true,
      line: { itemId, name: name.trim(), unit: null, price: Math.round(price * 100), option: null, maxPrice: null },
    });
    setName("");
    setRupees("");
  };

  return (
    <form onSubmit={add} className="space-y-2">
      <p className="text-xs font-semibold text-slate-700">Custom item (not in your catalog)</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Item name</span>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Item name, e.g. Delivery charge"
            maxLength={80}
            className="min-h-8 w-full rounded border border-slate-300 px-2 text-sm outline-none focus:border-blue-400"
          />
        </label>
        <label className="flex items-center gap-1 rounded border border-slate-300 px-2 focus-within:border-blue-400 sm:w-32">
          <span aria-hidden="true" className="text-sm text-slate-500">₹</span>
          <span className="sr-only">Price of one, in rupees</span>
          <input
            value={rupees}
            onChange={(e) => setRupees(e.target.value.replace(/[^\d.]/g, ""))}
            inputMode="decimal"
            placeholder="Price"
            className="min-h-8 w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </label>
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Back to search
        </button>
        <button
          type="submit"
          disabled={!valid}
          className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="size-3" /> Add to order
        </button>
      </div>
    </form>
  );
}

/**
 * "Add item": search the business's own items and add one to the order at today's price, or type
 * in a custom one. The list loads the first time it is opened.
 */
function AddItem({ onPick }: { onPick: (choice: OrderItemChoice) => void }) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [choices, setChoices] = useState<OrderItemChoice[] | null>(null);
  const [query, setQuery] = useState("");
  const [loading, startLoading] = useTransition();

  const openPicker = () => {
    setOpen(true);
    if (choices) return;
    startLoading(async () => {
      const result = await orderItemChoices();
      if (result.ok) setChoices(result.data);
      else toast.error(result.error);
    });
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={openPicker}
        className="inline-flex items-center gap-1 rounded-md border border-dashed border-blue-300 bg-white px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50"
      >
        <Plus className="size-3.5" /> Add item
      </button>
    );
  }

  if (custom) {
    return (
      <div className="rounded-md border border-blue-200 bg-white p-2">
        <CustomItem initialName={query.trim()} onAdd={onPick} onBack={() => setCustom(false)} />
      </div>
    );
  }

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (choices ?? []).filter((c) => {
    const text = `${c.line.name} ${c.line.option ?? ""}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });

  return (
    <div className="rounded-md border border-blue-200 bg-white p-2">
      <div className="flex items-center gap-2">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded border border-slate-300 px-2">
          <Search aria-hidden="true" className="size-3.5 shrink-0 text-slate-400" />
          <span className="sr-only">Search your items</span>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your items"
            maxLength={60}
            className="min-h-8 w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </label>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded p-1 text-slate-500 hover:bg-slate-100"
          aria-label="Close item search"
        >
          <X className="size-4" />
        </button>
      </div>
      {loading && <p className="px-1 pt-2 text-xs text-slate-500">Loading your items…</p>}
      {choices && matches.length === 0 && (
        <p className="px-1 pt-2 text-xs text-slate-500">
          {choices.length === 0 ? "You have no items yet." : "No item matches."}
        </p>
      )}
      {matches.length > 0 && (
        <ul className="mt-1 divide-y divide-slate-100">
          {matches.slice(0, SHOWN).map((c) => (
            <li key={c.key}>
              <button
                type="button"
                onClick={() => onPick(c)}
                className="flex w-full items-center gap-2 px-1 py-1.5 text-left text-sm hover:bg-blue-50"
              >
                <span className="min-w-0 flex-1 truncate text-slate-800">
                  {c.line.name}
                  {c.line.option && <span className="text-slate-500"> – {c.line.option}</span>}
                  {!c.inStock && <span className="text-xs text-red-600"> (out of stock)</span>}
                </span>
                <span className="shrink-0 text-xs text-slate-600">
                  {formatPriceRange(c.line.price, c.line.maxPrice)}
                </span>
                <Plus aria-hidden="true" className="size-3.5 shrink-0 text-blue-600" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {matches.length > SHOWN && (
        <p className="px-1 pt-1 text-xs text-slate-500">
          {matches.length - SHOWN} more. Type to narrow the list.
        </p>
      )}
      <button
        type="button"
        onClick={() => setCustom(true)}
        className="mt-1 w-full rounded px-1 py-1.5 text-left text-xs font-medium text-blue-700 hover:bg-blue-50"
      >
        Not in your catalog? Add {query.trim() ? `“${query.trim()}”` : "a custom item"} with your own price
      </button>
    </div>
  );
}

export function OrderEditor({
  orderId,
  lines: initial,
  onSave,
  onCancel,
}: {
  orderId: string;
  lines: OrderLine[];
  onSave: (lines: OrderLine[], total: number) => void;
  onCancel: () => void;
}) {
  const [lines, setLines] = useState<OrderLine[]>(() => initial.map((l) => ({ ...l })));
  const [saving, startSaving] = useTransition();

  const updateLine = (idx: number, patch: Partial<OrderLine>) => {
    setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  };

  const removeLine = (idx: number) => {
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  /** Adds a picked item, or one more of it when it is already in the order. */
  const addChoice = ({ line }: OrderItemChoice) => {
    setLines((prev) =>
      prev.some((l) => sameLine(l, line))
        ? prev.map((l) => (sameLine(l, line) ? { ...l, qty: Math.min(999, l.qty + 1) } : l))
        : [...prev, { ...line, qty: 1 }],
    );
  };

  const items = lines.filter((l) => !isDiscountLine(l));
  const subtotal = items.reduce((sum, l) => sum + l.price * l.qty, 0);
  // A percent discount ("Discount (10%)") follows the items: it is worked out again from today's subtotal.
  const shown = lines.map((l) => {
    const percent = isDiscountLine(l) ? /\((\d+(?:\.\d+)?)%\)$/.exec(l.name)?.[1] : undefined;
    return percent ? { ...l, price: -Math.round((subtotal * Number(percent)) / 100) } : l;
  });
  const discount = shown.find(isDiscountLine);
  const total = subtotal + (discount?.price ?? 0);

  /** One discount per order: a new one replaces the old. Kept as the last line. */
  const giveDiscount = (paise: number, label: string) => {
    setLines((prev) => [
      ...prev.filter((l) => !isDiscountLine(l)),
      { itemId: `${DISCOUNT_ID_PREFIX}${crypto.randomUUID()}`, name: label, unit: null, qty: 1, price: -paise, option: null, maxPrice: null },
    ]);
  };

  const save = () => {
    if (items.length === 0) return;
    if (total < 0) {
      toast.error("The discount is more than the order total. Change or remove it.");
      return;
    }
    startSaving(async () => {
      const result = await updateOrderLines({ orderId, lines: shown });
      if (result.ok) onSave(shown, result.data.total);
      else toast.error(result.error);
    });
  };

  return (
    <div className="space-y-2 rounded-lg border border-blue-200 bg-blue-50/50 p-3">
      <p className="text-xs font-semibold text-blue-700">Edit order items</p>
      {shown.map((line, idx) =>
        isDiscountLine(line) ? (
          <div key={line.itemId} className="flex items-center gap-2 text-sm">
            <span className="min-w-0 flex-1 font-medium text-green-700">{line.name}</span>
            <span className="w-16 text-right text-sm font-medium text-green-700">{formatPrice(line.price)}</span>
            <button
              type="button"
              onClick={() => removeLine(idx)}
              className="rounded p-1 text-red-500 hover:bg-red-50"
              aria-label="Remove discount"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ) : (
        <div key={`${line.itemId}-${line.option ?? ""}-${idx}`} className="flex flex-wrap items-center gap-2 text-sm">
          <div className="min-w-0 flex-1 basis-40">
            <span className="text-slate-800">{line.name}</span>
            {line.option && <span className="text-slate-500"> – {line.option}</span>}
          </div>
          {/* The business may change the price; a set price replaces any price range. */}
          <PriceInput
            paise={line.price}
            label={`Price of one ${line.name}, in rupees`}
            onChange={(price) => updateLine(idx, { price, maxPrice: null })}
          />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => updateLine(idx, { qty: Math.max(1, line.qty - 1) })}
              className="flex size-6 items-center justify-center rounded border border-slate-300 bg-white text-sm font-bold hover:bg-slate-100"
              aria-label={`One less ${line.name}`}
            >
              −
            </button>
            <input
              type="number"
              min={1}
              max={999}
              value={line.qty}
              onChange={(e) => updateLine(idx, { qty: Math.max(1, Math.min(999, Number(e.target.value) || 1)) })}
              className="w-12 rounded border border-slate-300 bg-white px-1 py-0.5 text-center text-sm"
              aria-label={`Quantity of ${line.name}`}
            />
            <button
              type="button"
              onClick={() => updateLine(idx, { qty: Math.min(999, line.qty + 1) })}
              className="flex size-6 items-center justify-center rounded border border-slate-300 bg-white text-sm font-bold hover:bg-slate-100"
              aria-label={`One more ${line.name}`}
            >
              +
            </button>
          </div>
          <span className="w-16 text-right text-sm font-medium text-slate-800">
            {formatPrice(line.price * line.qty)}
          </span>
          <button
            type="button"
            onClick={() => removeLine(idx)}
            className="rounded p-1 text-red-500 hover:bg-red-50"
            aria-label={`Remove ${line.name}`}
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
        ),
      )}
      {items.length === 0 && <p className="text-sm text-red-600">At least one item is required.</p>}
      <div className="flex flex-wrap items-start gap-2">
        <AddItem onPick={addChoice} />
        {items.length > 0 && <GiveDiscount subtotal={subtotal} onGive={giveDiscount} />}
      </div>
      <div className="flex items-center justify-between border-t border-blue-200 pt-2">
        <span className="text-sm font-bold text-slate-800">
          Total: {formatPrice(total)}
          {discount && (
            <span className="ml-1.5 text-xs font-normal text-slate-500 line-through">{formatPrice(subtotal)}</span>
          )}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <X className="size-3" /> Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || items.length === 0}
            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="size-3" /> {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
