"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { saveOrderMessage } from "@/app/actions/orders";
import { formatPriceRange, isDiscountLine, maxTotalOf } from "@/lib/item-options";
import { cx, formatPrice, waLink } from "@/lib/utils";
import type { OrderLine } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const DEFAULT_ORDER_MSG_HEADER = "Namaste {customer}, your order #{order} from {business} has been updated:";
export const DEFAULT_ORDER_MSG_FOOTER = "Thank you!";

/** The locked part: items, total and order link. The owner cannot change it. */
function itemsBlock(orderId: string, lines: OrderLine[], total: number) {
  const discount = lines.find(isDiscountLine);
  return [
    ...lines
      .filter((l) => !isDiscountLine(l))
      .map(
        (l, i) =>
          `${i + 1}. ${l.name}${l.option ? ` - ${l.option}` : ""}${l.unit ? ` (${l.unit})` : ""} x ${l.qty} = ${formatPriceRange(l.price * l.qty, l.maxPrice ? l.maxPrice * l.qty : null)}`,
      ),
    ...(discount ? [`${discount.name}: ${formatPrice(discount.price)}`] : []),
    "",
    `Total: ${formatPriceRange(total, maxTotalOf(lines))}`,
    "",
    `Order details: ${typeof window === "undefined" ? "" : window.location.origin}/o/${orderId}`,
  ].join("\n");
}

function fill(text: string, vars: { customer: string; order: string; business: string }) {
  return text
    .replaceAll("{customer}", vars.customer)
    .replaceAll("{order}", vars.order)
    .replaceAll("{business}", vars.business)
    .replace(/ +([,!.?:])/g, "$1")
    .replace(/ {2,}/g, " ")
    .trim();
}

/** Opens a dialog to write the message, then WhatsApp to the customer with the order as it is now. */
export function SendOrderWhatsApp({
  shopName,
  orderId,
  customerName,
  customerPhone,
  lines,
  total,
  defaultHeader,
  defaultFooter,
  canSaveDefault,
  className,
}: {
  shopName: string;
  orderId: string;
  customerName: string | null;
  customerPhone: string;
  lines: OrderLine[];
  total: number;
  defaultHeader: string | null;
  defaultFooter: string | null;
  /** Only the owner may change the business's default message. */
  canSaveDefault: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [header, setHeader] = useState(defaultHeader ?? DEFAULT_ORDER_MSG_HEADER);
  const [footer, setFooter] = useState(defaultFooter ?? DEFAULT_ORDER_MSG_FOOTER);
  const [saveDefault, setSaveDefault] = useState(false);
  const [, startSaving] = useTransition();

  const vars = { customer: customerName ?? "", order: orderId.toUpperCase(), business: shopName };

  const send = () => {
    const text = [fill(header, vars), "", itemsBlock(orderId, lines, total), ...(footer.trim() ? ["", fill(footer, vars)] : [])]
      .join("\n")
      .trim();
    // Open first, before any await, so the browser does not block the new tab.
    window.open(waLink(customerPhone, text), "_blank", "noopener");
    setOpen(false);
    if (canSaveDefault && saveDefault) {
      startSaving(async () => {
        const result = await saveOrderMessage(header, footer);
        if (result.ok) {
          toast.success("Saved as your default message.");
          router.refresh();
        } else toast.error(result.error);
      });
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cx(
          "inline-flex items-center gap-1.5 rounded-md bg-[#25d366] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#22bf5b]",
          className,
        )}
      >
        <img src="/whatsapp-icon.svg" alt="" className="size-3.5" /> Send to customer
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
          <div className="space-y-4">
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900">Send order to customer</DialogTitle>
              <DialogDescription className="text-sm text-slate-600">
                Write your own message. The items, total and order link are added for you.
              </DialogDescription>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`msg-top-${orderId}`}>Message top</Label>
              <Textarea
                id={`msg-top-${orderId}`}
                value={header}
                onChange={(e) => setHeader(e.target.value)}
                maxLength={500}
                rows={3}
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Lock className="size-3" /> Added automatically, can&apos;t be changed here
              </p>
              <pre className="font-sans text-sm whitespace-pre-wrap text-slate-700">{itemsBlock(orderId, lines, total)}</pre>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`msg-bottom-${orderId}`}>Message bottom</Label>
              <Textarea
                id={`msg-bottom-${orderId}`}
                value={footer}
                onChange={(e) => setFooter(e.target.value)}
                maxLength={500}
                rows={2}
              />
            </div>

            <p className="text-xs text-slate-500">
              {"{customer}"}, {"{order}"} and {"{business}"} are replaced with this order&apos;s details.
            </p>

            {canSaveDefault && (
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={saveDefault}
                  onChange={(e) => setSaveDefault(e.target.checked)}
                  className="size-4 accent-slate-900"
                />
                Use this message for all orders
              </label>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={send} className="bg-[#25d366] text-white hover:bg-[#22bf5b]">
                <img src="/whatsapp-icon.svg" alt="" className="size-4" /> Send on WhatsApp
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
