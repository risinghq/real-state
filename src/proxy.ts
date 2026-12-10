import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

import {
  defaultLocale,
  isLocale,
  isTranslated,
  LOCALE_COOKIE,
  localePath,
  locales,
  preferredLocale,
} from "@/i18n/config";
import { SIGNED_IN_COOKIE } from "@/lib/signed-in";

// An optimistic redirect for visitors with no session cookie. It does not prove
// the session is valid. Pages and actions check with src/lib/dal.ts.
function signedOut(request: NextRequest, section: string | undefined) {
  return section === "dashboard" && !getSessionCookie(request);
}

// URLs carry no language. The pages still live under app/[lang].
function oneLanguage(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [, first] = pathname.split("/");

  // A prefixed link, also one from when the site had more languages.
  if (isTranslated(first)) {
    const rest = pathname.slice(first.length + 1) || "/";
    return NextResponse.redirect(new URL(`${rest}${search}`, request.url));
  }
  if (signedOut(request, first)) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }
  const page = pathname === "/" ? "" : pathname;
  return NextResponse.rewrite(
    new URL(`/${defaultLocale}${page}${search}`, request.url),
  );
}

// Tells the browser's scripts whether there is a session cookie.
function markSignedIn(request: NextRequest, response: NextResponse) {
  const session = Boolean(getSessionCookie(request));
  if (session === request.cookies.has(SIGNED_IN_COOKIE)) return response;
  if (session) {
    response.cookies.set(SIGNED_IN_COOKIE, "1", { sameSite: "lax" });
  } else {
    response.cookies.delete(SIGNED_IN_COOKIE);
  }
  return response;
}

export function proxy(request: NextRequest) {
  return markSignedIn(request, route(request));
}

function route(request: NextRequest) {
  if (locales.length === 1) return oneLanguage(request);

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

  if (signedOut(request, section)) {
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
