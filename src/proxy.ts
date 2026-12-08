import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { RESERVED_SLUGS } from "@/lib/catalog-config";
import { SLUG_PATTERN } from "@/lib/utils";

/** Search and filter links that the home page used to answer, now answered by /business. */
const DIRECTORY_PARAMS = ["city", "type", "q", "page"];

/**
 * Directory searches go to /business/search and business page links with ?tab= or ?theme= go
 * to /[slug]/view (see below), so the plain pages can be cached. And two early
 * redirects:
 * - Old directory links (/?city=…) go to /business with a real 308, so bookmarks and Google
 *   results keep working. Done here because the page itself streams, too late for a status code.
 * - Signed-out visitors of the dashboard and admin pages go to the login page. This only looks
 *   for the session cookie; every page still checks the session in the database before showing
 *   anything (getUser in src/lib/auth.ts).
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname === "/") {
    if (!DIRECTORY_PARAMS.some((p) => searchParams.has(p))) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = "/business";
    return NextResponse.redirect(url, 308);
  }

  // /business is cached HTML; searches and filters are answered per request by /business/search.
  if (pathname === "/business") {
    if (!DIRECTORY_PARAMS.some((p) => searchParams.has(p))) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = "/business/search";
    return NextResponse.rewrite(url);
  }

  // /[slug] is cached HTML, the same for everyone. Links that ask for a tab or a theme preview
  // are answered per request by /[slug]/view; the address bar keeps the original link.
  if (!pathname.startsWith("/dashboard") && !pathname.startsWith("/admin")) {
    const slug = pathname.slice(1);
    if (!SLUG_PATTERN.test(slug) || RESERVED_SLUGS.has(slug)) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = `/${slug}/view`;
    return NextResponse.rewrite(url);
  }

  if (process.env.NODE_ENV === "development" && process.env.DEV_LOGIN_EMAIL) return NextResponse.next();
  if (!getSessionCookie(request, { cookiePrefix: "apnacatalog" })) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/business",
    "/dashboard/:path*",
    "/admin/:path*",
    { source: "/:slug", has: [{ type: "query", key: "tab" }] },
    { source: "/:slug", has: [{ type: "query", key: "theme" }] },
  ],
};
