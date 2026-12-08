"use client";

import Link from "next/link";
import { useSignedIn } from "@/lib/use-signed-in";

/** A pricing card's button. Signed-in visitors go to their plan page, the rest to the login page. */
export function PlanLink({ free, planName, className }: { free: boolean; planName: string; className?: string }) {
  const signedIn = useSignedIn();
  return (
    <Link href={signedIn ? "/dashboard/plan" : "/login"} className={className}>
      {free ? "Start free" : signedIn ? `Choose ${planName}` : "Start free, upgrade anytime"}
    </Link>
  );
}
