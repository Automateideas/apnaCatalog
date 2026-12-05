"use client";

import { useSyncExternalStore } from "react";

/**
 * "Install app" for the PWA. Chrome and Edge fire beforeinstallprompt once, soon after the page
 * loads, so it is caught here at module load and shared by every install button. iPhone has no
 * prompt: those buttons show the Share → Add to Home Screen steps instead.
 */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice?: Promise<{ outcome: string }> };

let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as InstallEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    emit();
  });
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const noop = () => () => {};

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) || (ua.includes("Mac") && navigator.maxTouchPoints > 1);
}

export function useInstallPrompt() {
  const event = useSyncExternalStore(subscribe, () => deferred, () => null);
  const standalone = useSyncExternalStore(noop, isStandalone, () => true);
  const ios = useSyncExternalStore(noop, isIos, () => false);

  return {
    /** Chrome/Edge/Android: the browser's own install dialog is ready. */
    canPrompt: Boolean(event) && !standalone,
    /** iPhone/iPad Safari, not yet on the home screen: needs the manual steps. */
    iosSteps: ios && !standalone,
    /** Opens the install dialog. True if the person installed. */
    install: async (): Promise<boolean> => {
      const current = deferred;
      if (!current) return false;
      await current.prompt();
      const choice = await current.userChoice?.catch(() => null);
      deferred = null;
      emit();
      return choice?.outcome === "accepted";
    },
  };
}
