/** Public address of the photo bucket (Cloudflare R2). Photos live at "<base>/<shop-link>/<folder>/<file>". */
export const MEDIA_BASE_URL = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? "").replace(/\/+$/, "");

/**
 * True for a photo stored in our own bucket. Not tied to one user's folder, because a shop
 * keeps its old photos after it moves to a different login account.
 */
export function isMediaUrl(url: string): boolean {
  return MEDIA_BASE_URL.startsWith("http") && url.startsWith(`${MEDIA_BASE_URL}/`) && !url.includes("..");
}

/** The path of one of our photos inside the bucket ("<userId>/<file>"), or null for any other URL. */
export function mediaPathOf(url: string): string | null {
  if (!isMediaUrl(url)) return null;
  const raw = url.slice(`${MEDIA_BASE_URL}/`.length).split("?")[0];
  let path: string;
  try {
    path = decodeURIComponent(raw);
  } catch {
    return null;
  }
  // Checked after decoding: "%2e%2e" would otherwise become ".." and reach another shop's folder.
  const segments = path.split("/");
  if (segments.some((s) => s === "" || s === "." || s === "..")) return null;
  return path;
}

/** Public URL of a file in the bucket. */
export const mediaUrlOf = (path: string) => `${MEDIA_BASE_URL}/${path}`;
