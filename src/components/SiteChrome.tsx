import Link from "next/link";
import { SITE_NAME } from "@/lib/utils";
import { DarkModeToggle } from "@/components/DarkModeToggle";

import { SiteNav } from "@/components/SiteNav";

/** The logo mark alone: a cobalt tile with a white "a" and a kesar dot (same as public/icon-light.svg). */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
      <rect width="100" height="100" rx="26" fill="#2346E0" />
      <circle cx="46" cy="54" r="21" fill="none" stroke="#FFFFFF" strokeWidth="11" />
      <rect x="62" y="20" width="11" height="68" rx="5.5" fill="#FFFFFF" />
      <circle cx="67.5" cy="28" r="4.5" fill="#FF8A00" />
    </svg>
  );
}

export function Logo({
  className = "",
  wordmarkClassName = "",
}: {
  className?: string;
  /** Lets a crowded header hide the name on very narrow phones; the mark stays. */
  wordmarkClassName?: string;
}) {
  return (
    <Link
      href="/"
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

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:h-18">
        <Logo className="shrink-0" />
        <div className="flex min-w-0 items-center gap-1">
          {/* On phones the toggle lives in the menu, so the header fits a 320px screen. */}
          <div className="hidden md:block">
            <DarkModeToggle />
          </div>
          <SiteNav signedIn={signedIn} />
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
