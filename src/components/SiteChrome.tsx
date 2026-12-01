import Link from "next/link";
import { SITE_NAME } from "@/lib/utils";
import { DarkModeToggle } from "@/components/DarkModeToggle";

import { SiteNav } from "@/components/SiteNav";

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
      className={`inline-flex items-center gap-2 text-[#1B2340] dark:text-slate-100 ${className}`}
    >
      {/* Same mark as public/icon-light.svg, inlined so it never flashes in late. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="size-7 shrink-0 sm:size-8"
      >
        <rect width="100" height="100" rx="26" fill="#1B2340" />
        <circle
          cx="46"
          cy="54"
          r="21"
          fill="none"
          stroke="#FBF7F0"
          strokeWidth="11"
        />
        <rect x="62" y="20" width="11" height="68" rx="5.5" fill="#FBF7F0" />
        <circle cx="67.5" cy="28" r="4.5" fill="#F29A1F" />
      </svg>
      <span className={`font-display text-lg leading-none sm:text-xl font-bold tracking-tight ${wordmarkClassName}`}>
        apna<span className="font-semibold text-tag">catalog</span>
      </span>
    </Link>
  );
}

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:h-16">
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
    <footer className="no-print mt-auto border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-3 text-sm text-slate-500 dark:text-slate-400 sm:flex-row sm:py-4 sm:px-6">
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
