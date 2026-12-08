import { authClient } from "@/lib/auth-client";

/**
 * Whether the visitor is signed in, asked from the browser. For cached pages (the home page)
 * that must look the same for everyone on the server; false until the answer arrives.
 */
export function useSignedIn(): boolean {
  return Boolean(authClient.useSession().data);
}
