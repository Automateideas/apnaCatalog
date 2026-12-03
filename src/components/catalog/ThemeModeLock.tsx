"use client";

import { useLayoutEffect } from "react";

/**
 * A business page shows its theme exactly as designed: every theme is light or dark by its
 * own choice (with a twin in the other mode), so the site's dark mode must not reach it.
 * While the page is open the `dark` class is taken off <html>, before the first paint, and
 * put back when the visitor leaves for the rest of the site.
 */
export function ThemeModeLock() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const wasDark = root.classList.contains("dark");
    root.classList.remove("dark");
    return () => {
      if (wasDark) root.classList.add("dark");
    };
  }, []);
  return null;
}
