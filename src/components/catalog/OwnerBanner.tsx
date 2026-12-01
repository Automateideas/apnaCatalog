import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function OwnerBanner() {
  return (
    <div className="sticky top-0 z-40 flex items-center justify-between gap-2 bg-brand px-4 py-2 text-sm text-white">
      <span className="min-w-0 truncate font-medium">Viewing your business</span>
      <Link href="/dashboard" className={buttonVariants({ size: "sm", variant: "outline", className: "shrink-0 border-white/40 bg-white/10 text-white hover:bg-white/20" })}>
        Dashboard
      </Link>
    </div>
  );
}
