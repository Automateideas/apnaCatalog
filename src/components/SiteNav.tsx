"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { InstallButton } from "@/components/InstallButton";
import { useSignedIn } from "@/lib/use-signed-in";
import { cx, SITE_NAME } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

const LINKS = [
  { href: "/business", label: "Find businesses" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
];

function LogoutButton({ className = "" }: { className?: string }) {
  return (
    <form action="/auth/signout" method="post" className={className}>
      <Button type="submit" variant="ghost" size="sm">
        Log out
      </Button>
    </form>
  );
}

/** SiteNav for cached pages: asks the browser whether the visitor is signed in. */
export function SiteNavAuto() {
  return <SiteNav signedIn={useSignedIn()} />;
}

/** Site navigation: links in the header on computers, a menu on phones. */
export function SiteNav({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href.startsWith("/#") ? false : pathname === href);

  const cta = signedIn
    ? { href: "/dashboard", label: "Dashboard" }
    : { href: "/login", label: "Add your business free" };

  return (
    <>
      <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isActive(l.href) ? "page" : undefined}
            className={cx(
              "text-sm font-medium hover:text-slate-900",
              isActive(l.href) ? "text-slate-900 underline decoration-tag decoration-2 underline-offset-8" : "text-slate-600",
            )}
          >
            {l.label}
          </Link>
        ))}
        {!signedIn && (
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Log in
          </Link>
        )}
        <InstallButton name={SITE_NAME} className={buttonVariants({ variant: "outline", size: "sm" })} />
        <Link href={cta.href} className={buttonVariants({ size: "sm" })}>
          {cta.label}
        </Link>
        {signedIn && <LogoutButton />}
      </nav>

      <div className="flex items-center gap-2 md:hidden">
        {/* On the narrowest phones this button is only in the menu, so the header fits. */}
        <Link href={cta.href} className={buttonVariants({ size: "sm", className: "max-[339px]:hidden" })}>
          {signedIn ? "Dashboard" : "Get started"}
        </Link>
        <Button variant="ghost" size="icon" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Menu />
        </Button>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-72 gap-0 p-0">
          <SheetTitle className="border-b border-slate-100 px-5 py-4 text-base font-bold">Menu</SheetTitle>
          <SheetDescription className="sr-only">Pages of the site</SheetDescription>
          <nav aria-label="Main" className="flex flex-col p-2">
            {[...LINKS, ...(signedIn ? [] : [{ href: "/login", label: "Log in" }])].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={cx(
                  "rounded-lg px-3 py-3 text-base font-medium hover:bg-slate-100",
                  isActive(l.href) ? "bg-brand-soft text-slate-900" : "text-slate-700",
                )}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href={cta.href}
              onClick={() => setOpen(false)}
              className={buttonVariants({ className: "mx-3 mt-3" })}
            >
              {cta.label}
            </Link>
            <InstallButton name={SITE_NAME} className={buttonVariants({ variant: "outline", className: "mx-3 mt-2" })} />
            {signedIn && <LogoutButton className="mx-3 mt-2" />}
            <div className="mt-2 flex items-center justify-between border-t border-slate-100 px-3 pt-2 text-base font-medium text-slate-700">
              Dark mode
              <DarkModeToggle />
            </div>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}
