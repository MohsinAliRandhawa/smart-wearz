import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/auth";

/**
 * Next.js 16 renamed middleware to proxy. This is an early gate only;
 * every admin page and server action re-checks the session server-side.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/madminh") && pathname !== "/madminh/login") {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    if (!verifyAdminToken(token)) {
      const url = request.nextUrl.clone();
      url.pathname = "/madminh/login";
      return NextResponse.redirect(url);
    }
  }
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/madminh/:path*"],
};
