import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { isLocale, isUnlocalizedPath } from "./i18n/locales";
import { REQUESTED_PATH_HEADER, requestedPath } from "./i18n/requested-path";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

/**
 * Language routing for the public site. A prefixed path (/de/act) goes
 * through next-intl, which serves German, French and Italian and sends /en/act
 * back to /act. An unprefixed path is English and passes straight on: the
 * rewrite to /en is next.config's, never this file's — a rewrite returned from
 * here fails behind the box's reverse proxy. See src/i18n/english.ts.
 *
 * A signed-in page has no language in its URL; it is told its own path, so
 * signing in can lead back to it (src/server/viewer.ts). Always written here,
 * so a value a client sends never counts.
 */
export default function proxy(request: NextRequest) {
  if (isUnlocalizedPath(request.nextUrl.pathname)) {
    const headers = new Headers(request.headers);
    headers.set(REQUESTED_PATH_HEADER, requestedPath(request.nextUrl));
    return NextResponse.next({ request: { headers } });
  }
  const first = request.nextUrl.pathname.split("/")[1] ?? "";
  return isLocale(first) ? intl(request) : NextResponse.next();
}

export const config = {
  // The API, auth, share pictures and files are not touched.
  matcher: ["/((?!api|og|auth|_next|_vercel|.*\\..*).*)"],
};
