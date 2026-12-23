import { NextRequest, NextResponse } from "next/server";
import { getUserBySessionToken } from "@/db/auth";
import { SESSION_COOKIE_NAME } from "@/lib/auth";

// Public discovery routes so visitors can see value, take the placement test,
// and try one complete sample lesson before creating an account.
const PUBLIC_PATHS = new Set([
  "/",
  "/method",
  "/placement-test",
  "/learn/B1/b1-unit-01",
  "/account",
  "/icon.svg",
  "/favicon.ico",
]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    PUBLIC_PATHS.has(pathname) ||
    pathname.startsWith("/api/auth/") ||
    pathname.startsWith("/_next/")
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value ?? null;
  let user = null;
  try {
    user = await getUserBySessionToken(token);
  } catch {
    user = null;
  }

  if (!user) {
    const loginUrl = new URL("/account", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)"],
};
