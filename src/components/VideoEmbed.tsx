"use client";

import { YouTubePlayer } from "@/components/ui/youtube-video-player";
import { parseVideoUrl } from "@/lib/video";
import { cx } from "@/lib/utils";

/**
 * Plays an item's Instagram reel or YouTube Short inside the page.
 * YouTube uses the expandable player: its thumbnail first, the player only on tap, so pages stay
 * light. Instagram has no public thumbnail or open player, so its own embed loads lazily.
 */
export function VideoEmbed({
  url,
  title,
  className,
  expandable = true,
}: {
  url: string | null | undefined;
  title: string;
  className?: string;
  /** Turn off inside dialogs and sheets: the full-screen overlay cannot escape them. */
  expandable?: boolean;
}) {
  const video = parseVideoUrl(url);
  if (!video) return null;

  return (
    <div className={cx("mx-auto w-full max-w-85", className)}>
      {video.kind === "youtube" ? (
        <YouTubePlayer
          videoId={video.id}
          expandable={expandable}
          title={`${title}: video`}
          customThumbnail={video.thumbUrl}
          containerClassName="rounded-xl border-0 bg-black shadow-none"
          // Shorts are vertical; the thumbnail is 4:3 with bars, so cover crops it to the frame.
          playerClassName="aspect-9/16 bg-black"
          expandedClassName="aspect-9/16 h-[90vh] w-auto max-w-[90vw] border-0 bg-black"
          thumbnailImageClassName="opacity-90"
          titleClassName="sr-only"
          playButtonClassName="size-16 border-white/20 bg-black/60 hover:bg-black/70 md:size-16"
          playIconClassName="size-8 fill-white text-white md:size-8"
        />
      ) : (
        // Instagram's embed adds a header and footer around the 9:16 video.
        <div className="relative aspect-9/19 w-full overflow-hidden rounded-xl bg-black">
          <iframe
            src={video.embedUrl}
            title={`${title}: video`}
            className="absolute inset-0 h-full w-full border-0 bg-white"
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
            allowFullScreen
          />
        </div>
      )}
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
