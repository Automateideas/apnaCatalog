"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  Home,
  MessageSquare,
  Package,
  Palette,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";
import { cx } from "@/lib/utils";

const TABS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/items", label: "Items", icon: Package, staff: true },
  {
    href: "/dashboard/orders",
    label: "Orders",
    icon: ShoppingCart,
    staff: true,
  },
  { href: "/dashboard/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/dashboard/shop", label: "Business details", icon: Store },
  { href: "/dashboard/theme", label: "Theme", icon: Palette },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/team", label: "Team", icon: Users },
  { href: "/dashboard/plan", label: "Plan", icon: CreditCard },
];

/** Employees see only the pages they may use (items and orders). */
const tabsFor = (staff: boolean) =>
  staff ? TABS.filter((t) => t.staff) : TABS;

function isActive(pathname: string | null, href: string) {
  return href === "/dashboard"
    ? pathname === href
    : (pathname?.startsWith(href) ?? false);
}

/** Horizontal scrollable tabs for mobile/tablet (below header). */
export function DashboardNav({ staff = false }: { staff?: boolean }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Dashboard"
      className="no-scrollbar flex w-full gap-1.5 overflow-x-auto py-2.5 lg:hidden"
    >
      {tabsFor(staff).map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={isActive(pathname, tab.href) ? "page" : undefined}
          className={cx(
            "flex min-h-9 items-center rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-colors",
            isActive(pathname, tab.href)
              ? "bg-ink text-white dark:bg-slate-100 dark:text-slate-900"
              : "bg-surface text-muted-foreground hover:text-ink dark:text-slate-300 dark:hover:text-slate-100",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

/** Vertical sidebar nav for desktop. */
export function DashboardSidebar({ staff = false }: { staff?: boolean }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1 py-2">
      {tabsFor(staff).map((tab) => {
        const Icon = tab.icon;
        const active = isActive(pathname, tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex min-h-11 items-center gap-3 rounded-full px-4 text-[0.95rem] font-semibold transition-colors",
              active
                ? "bg-card text-brand shadow-[0_1px_2px_rgb(27_29_41/0.06)] dark:text-blue-300"
                : "text-muted-foreground hover:bg-white/70 hover:text-ink dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
            )}
          >
            <Icon className="size-4.5 shrink-0" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
