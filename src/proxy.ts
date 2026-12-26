import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isValidLocale } from "./i18n/config";

const PUBLIC_BARE_PATHS = new Set([
  "/",
  "/biography",
  "/education",
  "/teachers",
  "/services",
  "/fatwas",
  "/books",
  "/articles",
  "/speeches",
  "/achievements",
  "/gallery",
  "/contact",
]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/icons") ||
    pathname === "/sw.js" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/offline" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-locale", "en");
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  if (firstSegment && isValidLocale(firstSegment)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-locale", firstSegment);
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.cookies.set("NEXT_LOCALE", firstSegment, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  const targetLocale =
    cookieLocale && isValidLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  if (
    PUBLIC_BARE_PATHS.has(pathname) ||
    pathname.startsWith("/fatwas/") ||
    pathname.startsWith("/books/") ||
    pathname.startsWith("/articles/") ||
    pathname.startsWith("/speeches/")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? `/${targetLocale}` : `/${targetLocale}${pathname}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

