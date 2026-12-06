import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/** Search and filter links that the home page used to answer, now answered by /business. */
const DIRECTORY_PARAMS = ["city", "type", "q", "page"];

/**
 * Two early redirects:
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
  matcher: ["/", "/dashboard/:path*", "/admin/:path*"],
};
