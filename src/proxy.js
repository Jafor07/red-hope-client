import { NextResponse } from "next/server";

/**
 * Next.js 16 Proxy (the new name for middleware). It runs before /dashboard
 * routes and forwards the requested pathname in an `x-pathname` request
 * header, so the dashboard layout can send logged-out visitors to
 * `/login?next=<the dashboard page they wanted>`.
 *
 * This is NOT the access check. The dashboard layout and every dashboard page
 * still verify the session and role on the server.
 */
export function proxy(request) {
  const requestHeaders = new Headers(request.headers);
  // Always overwrite the header so a value sent by the browser can't be used.
  // Only the pathname is forwarded; the login page re-checks it with
  // getSafeNextPath() before redirecting.
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
