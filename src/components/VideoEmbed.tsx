"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { parseVideoUrl } from "@/lib/video";
import { cx } from "@/lib/utils";

/**
 * Plays an item's Instagram reel or YouTube Short inside the page.
 * YouTube shows its thumbnail first and loads the player only on tap, so pages stay light.
 * Instagram has no public thumbnail, so its own embed (which shows the cover) loads lazily.
 */
export function VideoEmbed({ url, title, className }: { url: string | null | undefined; title: string; className?: string }) {
  const video = parseVideoUrl(url);
  const [playing, setPlaying] = useState(false);
  if (!video) return null;

  const frame = "absolute inset-0 h-full w-full border-0";

  return (
    <div className={cx("mx-auto w-full max-w-85", className)}>
      <div
        className={cx(
          "relative w-full overflow-hidden rounded-xl bg-black",
          // Instagram's embed adds a header and footer around the 9:16 video.
          video.kind === "youtube" ? "aspect-9/16" : "aspect-9/19",
        )}
      >
        {video.kind === "instagram" ? (
          <iframe
            src={video.embedUrl}
            title={`${title}: video`}
            className={cx(frame, "bg-white")}
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
            allowFullScreen
          />
        ) : playing ? (
          <iframe
            src={video.embedUrl}
            title={`${title}: video`}
            className={frame}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 cursor-pointer"
            aria-label={`Play video of ${title}`}
          >
            {/* The YouTube thumbnail is 4:3 with bars; cover crops it to the Short's frame. */}
            <img src={video.thumbUrl} alt="" loading="lazy" className="h-full w-full object-cover opacity-90" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-black/60 text-white transition-transform group-hover:scale-110">
                <Play className="ml-1 size-8 fill-white" />
              </span>
            </span>
          </button>
        )}
      </div>
      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1.5 block text-center text-xs text-(--t-muted,#64748b) underline"
      >
        Open on {video.kind === "youtube" ? "YouTube" : "Instagram"}
      </a>
    </div>
  );
}
