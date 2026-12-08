"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Flag } from "lucide-react";
import { cx } from "@/lib/utils";

// The form (and the dialog library under it) is downloaded only when someone is about to use it:
// on hover or focus, at the latest on the click.
const loadDialog = () => import("./ReportDialog");
const ReportDialog = dynamic(loadDialog, { ssr: false });

/** "Report this shop / item": asks why, then sends it to the shop owner and the Apnacatalog team. */
export function ReportButton({
  shopId,
  itemId,
  what,
  className,
}: {
  shopId: string;
  itemId?: string;
  /** "shop" or "item", for the wording. */
  what: "shop" | "item";
  className?: string;
}) {
  // The prop keeps the code name; people read "business".
  const noun = what === "shop" ? "business" : "item";
  const [open, setOpen] = useState(false);
  // Stays mounted after the first open, so closing can animate and the typed text is kept.
  const [used, setUsed] = useState(false);

  return (
    <>
      <button
        type="button"
        onPointerEnter={loadDialog}
        onFocus={loadDialog}
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
        className={cx("inline-flex items-center gap-1.5 text-sm text-(--t-muted) hover:text-(--t-text) hover:underline", className)}
      >
        <Flag className="size-3.5" aria-hidden="true" /> Report this {noun}
      </button>

      {used && <ReportDialog shopId={shopId} itemId={itemId} noun={noun} open={open} setOpen={setOpen} />}
    </>
  );
}
