import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function OwnerBanner() {
  return (
    <div className="sticky top-0 z-40 flex items-center justify-center gap-3 bg-brand/90 px-4 py-1.5 text-xs text-white/90 backdrop-blur">
      <span className="min-w-0 truncate">You are viewing your own shop</span>
      <Link href="/dashboard" className={buttonVariants({ size: "sm", variant: "outline", className: "h-7 shrink-0 rounded-full border-white/30 bg-white/15 px-3 text-xs text-white hover:bg-white/25" })}>
        Go to Dashboard
      </Link>
    </div>
  );
}
