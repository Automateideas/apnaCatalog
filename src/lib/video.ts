/**
 * An item's video: an Instagram reel or a YouTube Short (or any YouTube video). Shops paste the
 * link; we keep a clean copy and play it inside the page with the platform's own player.
 */
export type ItemVideo =
  | { kind: "youtube"; id: string; url: string; embedUrl: string; thumbUrl: string }
  | { kind: "instagram"; id: string; url: string; embedUrl: string; thumbUrl: null };

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const IG_CODE = /^[A-Za-z0-9_-]{5,40}$/;

/** The video behind a pasted link, or null when it is not an Instagram or YouTube video link. */
export function parseVideoUrl(raw: string | null | undefined): ItemVideo | null {
  const text = raw?.trim();
  if (!text) return null;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "youtu.be") {
    let id: string | null | undefined = null;
    if (host === "youtu.be") id = parts[0];
    else if (["shorts", "embed", "live", "v"].includes(parts[0] ?? "")) id = parts[1];
    else if (parts[0] === "watch") id = url.searchParams.get("v");
    if (!id || !YT_ID.test(id)) return null;
    return {
      kind: "youtube",
      id,
      url: `https://www.youtube.com/shorts/${id}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`,
      thumbUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === "instagram.com" || host === "instagr.am") {
    // instagram.com/reel/CODE, /reels/CODE, /p/CODE, /tv/CODE, also /username/reel/CODE.
    const at = parts.findIndex((p) => ["reel", "reels", "p", "tv"].includes(p));
    const code = at >= 0 ? parts[at + 1] : undefined;
    if (!code || !IG_CODE.test(code)) return null;
    return {
      kind: "instagram",
      id: code,
      url: `https://www.instagram.com/reel/${code}/`,
      embedUrl: `https://www.instagram.com/p/${code}/embed/`,
      thumbUrl: null,
    };
  }

  return null;
}
