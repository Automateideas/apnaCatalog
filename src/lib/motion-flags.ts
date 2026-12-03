/**
 * On/off switch for every animation and motion graphic on the site (see docs/visuals.md).
 * Set one to false to turn that visual off without touching any page.
 */
export const MOTION = {
  /** Item photos slide every 3 seconds: cards, item popup, item page (src/components/catalog/CardPhotos.tsx). */
  itemCarouselAutoplay: true,
} as const satisfies Record<string, boolean>;
