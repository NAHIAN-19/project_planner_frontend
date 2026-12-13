import { NextResponse, type NextRequest } from "next/server";

/** Pages a signed-out visitor may open. Everything else needs a session. */
const PUBLIC_PATHS = ["/", "/login", "/register", "/verify", "/forgot-password", "/reset-password", "/invite/accept", "/offline"];
/** Pages a signed-in user has no reason to see. */
const GUEST_ONLY_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"];

const matches = (pathname: string, paths: string[]) =>
  paths.some((path) => pathname === path || (path !== "/" && pathname.startsWith(`${path}/`)));

/**
 * Optimistic auth check based on the refresh cookie's presence. The real check
 * happens in /api/proxy, which refreshes or clears the session as needed.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = request.cookies.has("pp_refresh");

  if (!signedIn && !matches(pathname, PUBLIC_PATHS)) {
    const url = new URL("/login", request.url);
    if (pathname !== "/") url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }
  if (signedIn && matches(pathname, GUEST_ONLY_PATHS)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|media|_next/static|_next/image|favicon.ico|.*\\.[a-z0-9]+$).*)"],
};
