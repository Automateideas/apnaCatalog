"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { adminSetBonusItems } from "@/app/actions/admin";
import { promptDialog } from "@/components/dialogs";
import { Button } from "@/components/ui/button";

/** Admin: set the exact number of bonus items (on top of the plan) a shop has. */
export function BonusItemsButton({
  shopId,
  shopName,
  bonusItems,
}: {
  shopId: string;
  shopName: string;
  bonusItems: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="xs"
      disabled={pending}
      title="Extra items on top of the plan, earned by inviting sellers"
      onClick={async () => {
        const value = await promptDialog({
          title: `Bonus items for ${shopName}`,
          description:
            "Extra items this business can add on top of its plan. Invites add to this number by themselves. Setting it lower never deletes items the business already has; it only stops new ones.",
          label: "Bonus items",
          type: "tel",
          defaultValue: String(bonusItems),
          maxLength: 5,
          confirmLabel: "Save",
          validate: (v) => (/^\d{1,5}$/.test(v.trim()) && Number(v) <= 10_000 ? null : "Enter a whole number from 0 to 10000."),
        });
        if (value === null || value === undefined) return;
        const next = Number(value.trim());
        if (next === bonusItems) return;
        startTransition(async () => {
          try {
            const result = await adminSetBonusItems(shopId, next);
            if (!result.ok) {
              toast.error(result.error);
              return;
            }
            toast.success(`${shopName} now has ${next} bonus items.`);
            router.refresh();
          } catch {
            toast.error("Failed. Check your internet and try again.");
          }
        });
      }}
    >
      {pending ? "..." : `Bonus items: ${bonusItems}`}
    </Button>
  );
}
