"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Carousel from "@/components/Carousel";
import { MOTION } from "@/lib/motion-flags";
import { cx } from "@/lib/utils";

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (cb: () => void) => {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", cb);
  return () => query.removeEventListener("change", cb);
};

/**
 * An item's photos (product card, item popup, item page): swipe, drag or wait for the next one;
 * tap a photo for onOpen. Autoplay pauses off screen and on hover, and never runs for visitors
 * who asked for less motion.
 */
export function CardPhotos({
  urls,
  name,
  aspectRatio,
  onOpen,
  sizes = "(max-width: 640px) 50vw, 25vw",
}: {
  urls: string[];
  name: string;
  /** Width / height of the photo box the carousel fills. */
  aspectRatio: number;
  onOpen?: (index: number) => void;
  /** next/image sizes for one photo at this box's width. */
  sizes?: string;
}) {
  const [index, setIndex] = useState(0);
  const reduce = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => true);

  const items = urls.map((url, i) => (
    <button
      key={url}
      type="button"
      onClick={() => onOpen?.(i)}
      className={cx("relative block h-full w-full", onOpen && "cursor-pointer")}
      aria-label={urls.length > 1 ? `Photo ${i + 1} of ${urls.length}: ${name}` : name}
    >
      <Image src={url} alt="" fill sizes={sizes} className="object-contain" draggable={false} priority={i === 0} />
    </button>
  ));

  return (
    <div className="relative h-full w-full">
      <Carousel
        items={items}
        bare
        frame={false}
        effect="slide"
        gap={0}
        radius={0}
        indicator="none"
        baseWidth="100%"
        aspectRatio={aspectRatio}
        loop
        autoplay={MOTION.itemCarouselAutoplay && !reduce}
        autoplayDelay={3000}
        pauseOnHover
        theme="light"
        ariaLabel={`${urls.length} photos of ${name}`}
        onChange={setIndex}
      />
      {urls.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-1.5 z-20 flex justify-center gap-1" aria-hidden="true">
          {urls.map((url, i) => (
            <span
              key={url}
              className={cx("h-1.5 rounded-full bg-white shadow transition-all", i === index ? "w-4" : "w-1.5 opacity-60")}
            />
          ))}
        </div>
      )}
    </div>
  );
}
