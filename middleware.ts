import { NextResponse, type NextRequest } from "next/server";

// Only checks that a session cookie exists, so it stays instant. Whether the
// session is valid is checked on the server wherever data is read.
export function middleware(request: NextRequest) {
  const hasSession = request.cookies.has("session");
  const isHome = request.nextUrl.pathname === "/";

  if (isHome && hasSession)
    return NextResponse.redirect(new URL("/dashboard", request.url));
  if (!isHome && !hasSession)
    return NextResponse.redirect(new URL("/sign-in", request.url));
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/create-interview/:path*", "/coding/:path*"],
};
