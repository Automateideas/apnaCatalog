import Link from "next/link";
import { SITE_NAME } from "@/lib/utils";
import { DarkModeToggle } from "@/components/DarkModeToggle";

import { SiteNav, SiteNavAuto } from "@/components/SiteNav";
import { ForBusinessesLink } from "@/components/StartLink";

import { LogoMark } from "@/components/LogoMark";

export { LogoMark };

export function Logo({
  className = "",
  wordmarkClassName = "",
  href = "/",
}: {
  className?: string;
  /** Lets a crowded header hide the name on very narrow phones; the mark stays. */
  wordmarkClassName?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={SITE_NAME}
      className={`inline-flex items-center gap-2 text-ink dark:text-slate-100 ${className}`}
    >
      {/* The mark (same as public/favicon.svg). Inlined so it never flashes in late. */}
      <LogoMark className="size-7 shrink-0 sm:size-9" />
      <span
        className={`font-display text-lg leading-none font-bold tracking-[-0.02em] font-stretch-112% sm:text-2xl ${wordmarkClassName}`}
      >
        apnacatalog
      </span>
    </Link>
  );
}

/** Leave signedIn out on cached pages: the browser then asks whether the visitor is signed in. */
export function SiteHeader({ signedIn }: { signedIn?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:h-18">
        <Logo className="shrink-0" />
        <div className="flex min-w-0 items-center gap-1">
          {/* On phones the toggle lives in the menu, so the header fits a 320px screen. */}
          <div className="hidden md:block">
            <DarkModeToggle />
          </div>
          {signedIn === undefined ? <SiteNavAuto /> : <SiteNav signedIn={signedIn} />}
        </div>
      </div>
    </header>
  );
}

/**
 * Header of the business directory (/business), for customers: no sign-up or login push, just
 * the logo (back to the list) and one quiet link for business owners.
 */
export function CustomerHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:h-16">
        <Logo href="/business" className="shrink-0" />
        <div className="flex items-center gap-1">
          <DarkModeToggle />
          <ForBusinessesLink className="rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100" />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t border-border/70 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground dark:text-slate-400 sm:flex-row sm:px-6">
        <p>
          © {new Date().getFullYear()} {SITE_NAME}. Made for local businesses in
          India.
        </p>
        <nav className="flex gap-5">
          <Link
            href="/pricing"
            className="hover:text-slate-900 dark:hover:text-slate-100"
          >
            Pricing
          </Link>
          <Link
            href="/login"
            className="hover:text-slate-900 dark:hover:text-slate-100"
          >
            Login
          </Link>
          <Link
            href="/privacy"
            className="hover:text-slate-900 dark:hover:text-slate-100"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="hover:text-slate-900 dark:hover:text-slate-100"
          >
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
