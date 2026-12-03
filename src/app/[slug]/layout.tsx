import { ThemeModeLock } from "@/components/catalog/ThemeModeLock";
// The structure of each theme (arches, spotlights, stickers, bento) and its motion.
import "@/components/catalog/skins.css";

/** Every business page (catalog, item, review) shows its theme as designed, never in site dark mode. */
export default function BusinessLayout({ children }: LayoutProps<"/[slug]">) {
  return (
    <>
      <ThemeModeLock />
      {children}
    </>
  );
}
