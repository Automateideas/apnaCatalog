"use client";

import { useState, useTransition, useRef } from "react";
import Link from "next/link";
import { Phone, StickyNote, Check, Pencil } from "lucide-react";
import { updateOrderStatus, updateOrderNote, type OrderStatus } from "@/app/actions/orders";
import { formatPriceRange, isDiscountLine, maxTotalOf } from "@/lib/item-options";
import { formatDateTime, formatPrice } from "@/lib/utils";
import type { OrderLine } from "@/db/schema";
import { OrderEditor } from "./OrderEditor";
import { SendOrderWhatsApp } from "./SendOrderWhatsApp";

const STATUSES = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending", color: "bg-yellow-100 text-yellow-800" },
  { value: "confirmed", label: "Confirmed", color: "bg-blue-100 text-blue-800" },
  { value: "delivered", label: "Delivered", color: "bg-green-100 text-green-800" },
  { value: "cancelled", label: "Cancelled", color: "bg-red-100 text-red-800" },
] as const;

const statusColor = (s: string) => {
  const found = STATUSES.find((x) => x.value === s);
  return found && "color" in found ? found.color : "bg-slate-100 text-slate-700";
};

type Order = {
  id: string;
  customerName: string | null;
  customerPhone: string | null;
  note: string | null;
  shopNote: string | null;
  status: string;
  lines: OrderLine[];
  total: number;
  createdAt: Date;
};

function NoteEditor({ orderId, initial }: { orderId: string; initial: string | null }) {
  const [value, setValue] = useState(initial ?? "");
  const [saved, setSaved] = useState(initial ?? "");
  const [saving, startSaving] = useTransition();
  const [showTick, setShowTick] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const dirty = value.trim() !== (saved ?? "");

  const save = () => {
    if (!dirty) return;
    startSaving(async () => {
      const result = await updateOrderNote(orderId, value);
      if (result.ok) {
        setSaved(value.trim() || "");
        setShowTick(true);
        setTimeout(() => setShowTick(false), 1500);
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <StickyNote className="size-3.5 shrink-0 text-slate-400" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); save(); inputRef.current?.blur(); } }}
        placeholder="Add note..."
        className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
        disabled={saving}
      />
      {showTick && <Check className="size-3.5 text-green-600" />}
      {dirty && !saving && (
        <button type="button" onClick={save} className="rounded-md bg-slate-900 px-2 py-0.5 text-xs text-white hover:bg-slate-800">
          Save
        </button>
      )}
      {saving && <span className="text-xs text-slate-400">Saving…</span>}
    </div>
  );
}

export function OrdersList({
  orders: initial,
  message,
}: {
  orders: Order[];
  message: { shopName: string; defaultHeader: string | null; defaultFooter: string | null; canSaveDefault: boolean };
}) {
  const [orders, setOrders] = useState(initial);
  const [filter, setFilter] = useState("all");
  const [pending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const counts = orders.reduce(
    (acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const changeStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, status);
      if (!result.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: initial.find((i) => i.id === orderId)?.status ?? "pending" } : o)),
        );
      }
    });
  };

  return (
    <div className="space-y-3">
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => {
          const c = s.value === "all" ? orders.length : (counts[s.value] ?? 0);
          return (
            <button
              key={s.value}
              type="button"
              onClick={() => setFilter(s.value)}
              className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                filter === s.value
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {s.label} ({c})
            </button>
          );
        })}
      </div>

      {/* Orders list */}
      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No {filter} orders.</p>
      ) : (
        <ul className="rounded-xl border bg-card divide-y divide-slate-100">
          {filtered.map((order) => (
            <li key={order.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900">
                    <Link href={`/o/${order.id}`} target="_blank" className="hover:underline">
                      #{order.id.toUpperCase()}
                    </Link>
                    {order.customerName && (
                      <span className="font-normal text-slate-600"> from {order.customerName}</span>
                    )}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                    <span>{formatDateTime(order.createdAt)}</span>
                    {order.customerPhone && (
                      <a href={`tel:${order.customerPhone}`} className="inline-flex items-center gap-1 text-blue-600 hover:underline">
                        <Phone className="size-3" />
                        {order.customerPhone}
                      </a>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm text-slate-500">
                    {order.lines
                      .map((l) =>
                        isDiscountLine(l)
                          ? `${l.name} ${formatPrice(l.price)}`
                          : `${l.name}${l.option ? ` - ${l.option}` : ""} × ${l.qty}`,
                      )
                      .join(", ")}
                  </p>
                  {order.note && (
                    <p className="mt-1 text-sm text-slate-500 italic">Customer note: {order.note}</p>
                  )}
                </div>
                <span className="shrink-0 font-bold text-slate-900">
                  {formatPriceRange(order.total, maxTotalOf(order.lines))}
                </span>
              </div>

              {/* Status controls */}
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColor(order.status)}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
                <div className="flex flex-wrap gap-1">
                  {(["pending", "confirmed", "delivered", "cancelled"] as const)
                    .filter((s) => s !== order.status)
                    .map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={pending}
                        onClick={() => changeStatus(order.id, s)}
                        className="rounded-md border border-slate-200 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                      >
                        {s === "confirmed" ? "Confirm" : s === "delivered" ? "Delivered" : s === "cancelled" ? "Cancel" : "Pending"}
                      </button>
                    ))}
                </div>
              </div>

              {/* Edit order lines */}
              {editingId !== order.id && (
                <div className="flex flex-wrap items-center gap-2">
                  {order.status !== "delivered" && order.status !== "cancelled" && (
                    <button
                      type="button"
                      onClick={() => setEditingId(order.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50"
                    >
                      <Pencil className="size-3" /> Edit items
                    </button>
                  )}
                  {order.customerPhone && (
                    <SendOrderWhatsApp
                      {...message}
                      orderId={order.id}
                      customerName={order.customerName}
                      customerPhone={order.customerPhone}
                      lines={order.lines}
                      total={order.total}
                    />
                  )}
                </div>
              )}
              {editingId === order.id && (
                <OrderEditor
                  orderId={order.id}
                  lines={order.lines}
                  onSave={(lines, total) => {
                    setOrders((prev) =>
                      prev.map((o) => (o.id === order.id ? { ...o, lines, total } : o)),
                    );
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                />
              )}

              {/* Shop note */}
              <NoteEditor orderId={order.id} initial={order.shopNote} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
