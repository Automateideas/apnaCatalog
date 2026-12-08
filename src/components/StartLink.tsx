"use client";

import Link from "next/link";
import { useSignedIn } from "@/lib/use-signed-in";

/** Directory header link: "For businesses", or "Dashboard" once the browser knows you are signed in. */
export function ForBusinessesLink({ className }: { className?: string }) {
  const signedIn = useSignedIn();
  return (
    <Link href={signedIn ? "/dashboard" : "/"} className={className}>
      {signedIn ? "Dashboard" : "For businesses"}
    </Link>
  );
}

/** "Add your business free", or "Go to your dashboard" once the browser knows you are signed in. */
export function StartLink({ className }: { className?: string }) {
  const signedIn = useSignedIn();
  return (
    <Link href={signedIn ? "/dashboard" : "/login"} className={className}>
      {signedIn ? "Go to your dashboard" : "Add your business free"}
    </Link>
  );
}
