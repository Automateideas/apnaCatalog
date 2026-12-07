"use client";

import { useState, useTransition } from "react";
import { Trash2, X, Save } from "lucide-react";
import { toast } from "sonner";
import { updateOrderLines } from "@/app/actions/orders";
import { formatPrice } from "@/lib/utils";
import type { OrderLine } from "@/db/schema";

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

  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);

  const save = () => {
    if (lines.length === 0) return;
    startSaving(async () => {
      const result = await updateOrderLines({ orderId, lines });
      if (result.ok) onSave(lines, result.data.total);
      else toast.error(result.error);
    });
  };

  return (
    <div className="space-y-2 rounded-lg border border-blue-200 bg-blue-50/50 p-3">
      <p className="text-xs font-semibold text-blue-700">Edit order items</p>
      {lines.map((line, idx) => (
        <div key={`${line.itemId}-${line.option ?? ""}-${idx}`} className="flex items-center gap-2 text-sm">
          <div className="min-w-0 flex-1">
            <span className="text-slate-800">{line.name}</span>
            {line.option && <span className="text-slate-500"> – {line.option}</span>}
            <span className="ml-1 text-slate-500">@ {formatPrice(line.price)}</span>
          </div>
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
      ))}
      {lines.length === 0 && <p className="text-sm text-red-600">At least one item is required.</p>}
      <div className="flex items-center justify-between border-t border-blue-200 pt-2">
        <span className="text-sm font-bold text-slate-800">Total: {formatPrice(total)}</span>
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
            disabled={saving || lines.length === 0}
            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="size-3" /> {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
