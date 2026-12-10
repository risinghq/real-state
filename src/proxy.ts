import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

import {
  isLocale,
  LOCALE_COOKIE,
  localePath,
  preferredLocale,
} from "@/i18n/config";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [, first, section] = pathname.split("/");
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;

  if (!isLocale(first)) {
    const locale = preferredLocale(
      saved,
      request.headers.get("accept-language"),
    );
    return NextResponse.redirect(
      new URL(`${localePath(locale, pathname)}${search}`, request.url),
    );
  }

  // An optimistic redirect for visitors with no session cookie. It does not
  // prove the session is valid. Pages and actions check with src/lib/dal.ts.
  if (section === "dashboard" && !getSessionCookie(request)) {
    return NextResponse.redirect(
      new URL(localePath(first, "/signin"), request.url),
    );
  }

  const response = NextResponse.next();
  // Only a page load is a choice of language. A prefetch is not.
  if (saved !== first && request.headers.get("sec-fetch-dest") === "document") {
    response.cookies.set(LOCALE_COOKIE, first, {
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
  return response;
}

// Everything but the API, Next.js internals and files.
export const config = {
  matcher: ["/((?!api/|_next/|_vercel/|.*\\..*).*)"],
};
