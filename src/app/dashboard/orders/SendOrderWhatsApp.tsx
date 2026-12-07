"use client";

import { formatPriceRange, maxTotalOf } from "@/lib/item-options";
import { cx, waLink } from "@/lib/utils";
import type { OrderLine } from "@/db/schema";

function orderText(shopName: string, orderId: string, customerName: string | null, lines: OrderLine[], total: number) {
  const maxTotal = maxTotalOf(lines);
  return [
    `Namaste${customerName ? ` ${customerName}` : ""}, your order #${orderId.toUpperCase()} from ${shopName} has been updated:`,
    "",
    ...lines.map(
      (l, i) =>
        `${i + 1}. ${l.name}${l.option ? ` - ${l.option}` : ""}${l.unit ? ` (${l.unit})` : ""} x ${l.qty} = ${formatPriceRange(l.price * l.qty, l.maxPrice ? l.maxPrice * l.qty : null)}`,
    ),
    "",
    `Total: ${formatPriceRange(total, maxTotal)}`,
    "",
    `Order details: ${window.location.origin}/o/${orderId}`,
  ].join("\n");
}

/** Opens WhatsApp to the customer with the order as it is now. */
export function SendOrderWhatsApp({
  shopName,
  orderId,
  customerName,
  customerPhone,
  lines,
  total,
  className,
}: {
  shopName: string;
  orderId: string;
  customerName: string | null;
  customerPhone: string;
  lines: OrderLine[];
  total: number;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        window.open(waLink(customerPhone, orderText(shopName, orderId, customerName, lines, total)), "_blank", "noopener")
      }
      className={cx(
        "inline-flex items-center gap-1.5 rounded-md bg-[#25d366] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#22bf5b]",
        className,
      )}
    >
      <img src="/whatsapp-icon.svg" alt="" className="size-3.5" /> Send to customer
    </button>
  );
}
