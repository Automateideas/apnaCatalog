"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, LogOut, Menu, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

const ROW = "flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium text-slate-700 hover:bg-slate-100";

/**
 * The dashboard header on phones: one menu button instead of View catalog, Admin and Log out,
 * so the header fits any phone width and any text size.
 */
export function DashboardMenu({ shopSlug, isAdmin }: { shopSlug: string | null; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="icon" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
        <Menu />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-72 gap-0 p-0">
          <SheetTitle className="border-b border-slate-100 px-5 py-4 text-base font-bold">Menu</SheetTitle>
          <SheetDescription className="sr-only">Your business and account</SheetDescription>
          <nav aria-label="Account" className="flex flex-col p-2">
            {shopSlug && (
              <a href={`/${shopSlug}`} target="_blank" onClick={() => setOpen(false)} className={ROW}>
                <ExternalLink className="size-5 text-slate-500" /> View catalog
              </a>
            )}
            {isAdmin && (
              <Link href="/admin" onClick={() => setOpen(false)} className={ROW}>
                <ShieldCheck className="size-5 text-slate-500" /> Admin
              </Link>
            )}
            <form action="/auth/signout" method="post">
              <button type="submit" className={`${ROW} w-full`}>
                <LogOut className="size-5 text-slate-500" /> Log out
              </button>
            </form>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}
