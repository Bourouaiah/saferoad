import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const SUPPORTED_LOCALES = ["ar", "fr", "en"] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];

function getLocaleFromPath(pathname: string): Locale | null {
  const first = pathname.split("/").filter(Boolean)[0];
  if (!first) return null;
  return (SUPPORTED_LOCALES as readonly string[]).includes(first) ? (first as Locale) : null;
}

function stripLocale(pathname: string, locale: Locale) {
  return pathname.replace(new RegExp(`^/${locale}`), "") || "/";
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Redirect root to default locale
  if (pathname === "/") {
    const url = req.nextUrl.clone();
    url.pathname = "/fr";
    return NextResponse.redirect(url);
  }

  const locale = getLocaleFromPath(pathname);
  if (!locale) return NextResponse.next();

  // Keep current locale available to the root layout (for html lang/dir)
  const res = NextResponse.next();
  res.cookies.set("NEXT_LOCALE", locale, { path: "/" });

  const localizedPath = stripLocale(pathname, locale);

  const needsAdmin = localizedPath.startsWith("/admin");
  const needsDriver = localizedPath.startsWith("/driver");
  const isAuthPage =
    localizedPath === "/login" || localizedPath === "/register";

  // IMPORTANT: middleware runs on the Edge runtime; don't import Node-only modules.
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  if (token && isAuthPage) {
    const role = (token as any).role as string | undefined;
    const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";
    const url = req.nextUrl.clone();
    url.pathname = isAdmin
      ? `/${locale}/admin/dashboard`
      : `/${locale}/driver/dashboard`;
    const redirect = NextResponse.redirect(url);
    redirect.cookies.set("NEXT_LOCALE", locale, { path: "/" });
    return redirect;
  }

  if (!needsAdmin && !needsDriver) return res;

  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}/login`;
    const redirect = NextResponse.redirect(url);
    redirect.cookies.set("NEXT_LOCALE", locale, { path: "/" });
    return redirect;
  }

  const role = (token as any).role as string | undefined;

  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";
  if (needsAdmin && !isAdmin) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  res.headers.set(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, max-age=0",
  );

  return res;
}

export const config = {
  matcher: ["/", "/(ar|fr|en)/:path*"],
};

