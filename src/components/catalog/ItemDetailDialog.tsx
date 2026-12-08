"use client";

import type { ReactNode } from "react";
import { Heart, Share2 } from "lucide-react";
import { cartKey, formatPriceRange } from "@/lib/item-options";
import { unavailableLabel } from "@/lib/property";
import { cx } from "@/lib/utils";
import { VideoEmbed } from "@/components/VideoEmbed";
import { ReportButton } from "@/components/ReportButton";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CardPhotos } from "./CardPhotos";
import type { CatalogItem } from "./Catalog";

/** One item's details. Loaded only when a customer opens an item. */
export default function ItemDetailDialog({
  item,
  shopId,
  enquiry,
  price,
  enquireHref,
  pageHref,
  qtyControl,
  hasCart,
  isFav,
  onToggleFav,
  onShare,
  onOpenPhoto,
  onClose,
}: {
  item: CatalogItem;
  shopId: string;
  /** Property listings: enquire on WhatsApp instead of adding to the cart. */
  enquiry: boolean;
  price: ReactNode;
  enquireHref: string;
  pageHref: string;
  qtyControl: (key: string, label: string, compact?: boolean) => ReactNode;
  hasCart: boolean;
  isFav: boolean;
  onToggleFav: () => void;
  onShare: () => void;
  onOpenPhoto: (index: number) => void;
  onClose: () => void;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="t-page max-h-[92dvh] gap-0 overflow-y-auto bg-(--t-surface) p-0 sm:max-w-md">
        {item.imageUrls.length > 0 && (
          <div className="relative w-full bg-(--ps)" style={{ aspectRatio: "4/3" }}>
            <CardPhotos
              key={item.id}
              urls={item.imageUrls}
              name={item.name}
              aspectRatio={4 / 3}
              sizes="(max-width: 640px) 100vw, 448px"
              onOpen={onOpenPhoto}
            />
          </div>
        )}
        <div className="space-y-3 p-5">
          <div>
            <DialogTitle className="t-head text-xl text-(--t-text)">{item.name}</DialogTitle>
            <p className="mt-1 text-lg">
              {price}
              {item.unit && <span className="ml-1.5 text-sm text-(--t-muted)">/ {item.unit}</span>}
            </p>
          </div>
          {item.description ? (
            <DialogDescription className="text-sm whitespace-pre-line text-(--t-text) opacity-90">
              {item.description}
            </DialogDescription>
          ) : (
            <DialogDescription className="sr-only">Price and options of {item.name}</DialogDescription>
          )}
          {item.videoUrl && <VideoEmbed key={item.id} url={item.videoUrl} title={item.name} expandable={false} />}
          {enquiry && item.details.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-(--t-radius) border border-(--t-border) p-3 text-sm">
              {item.details.map((d) => (
                <div key={d.label}>
                  <dt className="text-xs text-(--t-muted)">{d.label}</dt>
                  <dd className="font-medium text-(--t-text)">{d.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {enquiry ? (
            <div className="space-y-2">
              {item.inStock ? (
                <a
                  href={enquireHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "whatsapp", className: "w-full text-base" })}
                >
                  Enquire on WhatsApp
                </a>
              ) : (
                <p className="font-semibold text-(--t-muted)">{unavailableLabel(item.listing)}</p>
              )}
              <a href={pageHref} className="block text-center text-sm text-(--t-muted) underline">
                Open this listing&apos;s page to share it
              </a>
            </div>
          ) : !item.inStock ? (
            <p className="font-medium text-(--t-muted)">Out of stock</p>
          ) : item.options.length > 0 ? (
            <ul className="divide-y divide-(--t-border) rounded-(--t-radius) border border-(--t-border)">
              {item.options.map((o) => (
                <li key={o.id} className="flex items-center gap-3 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-(--t-text)">{o.name}</p>
                    <p className="text-sm text-(--t-muted)">{formatPriceRange(o.price, o.maxPrice)}</p>
                  </div>
                  {qtyControl(cartKey(item.id, o.id), `${item.name} (${o.name})`, true)}
                </li>
              ))}
            </ul>
          ) : (
            <div className="max-w-40">{qtyControl(item.id, item.name)}</div>
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="t-btn flex-1 border-(--t-border)"
            >
              {hasCart ? "Continue shopping" : "Close"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onToggleFav}
              className="t-btn border-(--t-border)"
              aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
            >
              <Heart className={cx("size-4", isFav && "fill-red-500 text-red-500")} />
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onShare}
              className="t-btn border-(--t-border)"
              aria-label={`Share ${item.name}`}
            >
              <Share2 className="size-4" />
            </Button>
          </div>
          <div className="text-center">
            <ReportButton shopId={shopId} itemId={item.id} what="item" />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
