"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { OrderEditor } from "@/app/dashboard/orders/OrderEditor";
import { buttonVariants } from "@/components/ui/button";
import type { OrderLine } from "@/db/schema";

export function EditOrderButton({ orderId, lines }: { orderId: string; lines: OrderLine[] }) {
  const [editing, setEditing] = useState(false);
  const router = useRouter();

  if (!editing) {
    return (
      <button type="button" onClick={() => setEditing(true)} className={buttonVariants({ variant: "outline" })}>
        <Pencil className="size-4" /> Edit items
      </button>
    );
  }

  return (
    <div className="w-full">
      <OrderEditor
        orderId={orderId}
        lines={lines}
        onSave={() => {
          setEditing(false);
          toast.success("Order updated.");
          router.refresh();
        }}
        onCancel={() => setEditing(false)}
      />
    </div>
  );
}
