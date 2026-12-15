import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";

import { ANALYTICS_COOKIE, isAuthConfigured, verifySessionValue } from "@/lib/analytics-auth";
import { DEFAULT_SITE_URL, getSiteHostname, getSiteUrl, LEGACY_HOSTS } from "@/lib/site-url";
import { recordProbe } from "@/lib/visits";

/**
 * Requests for things this site has never had: scanner sweeps, not readers.
 *
 * Matched here rather than on the 404 page for one reason — the 404 page only
 * records a visit if the client runs JavaScript, so a plain scanner was
 * invisible while a headless-browser one was counted as a genuine visit. The
 * middleware sees both.
 *
 * Kept to signatures that cannot collide with a real route: everything below
 * either names software the site does not run, or a file that is never served.
 */
const PROBE_PATTERNS: RegExp[] = [
  /^\/wp-(admin|login|content|includes|json)/i,
  /^\/(xmlrpc|wlwmanifest)\.php/i,
  /\.(php|phtml|asp|aspx|jsp|cgi|sql|bak|old|swp|ini|conf|yml|yaml)$/i,
  /^\/\.(env|git|aws|ssh|vscode|idea|well-known\/security)/i,
  /^\/(phpmyadmin|pma|myadmin|adminer|cpanel|webmail|cgi-bin|vendor|owa|autodiscover)(\/|$)/i,
  /^\/(config|backup|dump|database|db|credentials|secrets?)(\.|\/|$)/i,
  // Localised sitemaps: this site has no locale prefixes, so /ru/sitemap.xml
  // and friends are a crawler fishing for a multilingual URL list.
  /^\/[a-z]{2}(-[a-z]{2})?\/sitemap[^/]*\.xml$/i,
  /^\/(sitemap[^/]*\.xml|robots\.txt)\/.+/i,
  /^\/(telescope|actuator|solr|jenkins|graphql|_ignition)(\/|$)/i,
];

function isProbe(pathname: string): boolean {
  return PROBE_PATTERNS.some((re) => re.test(pathname));
}

/** Vercel URL-encodes the city header; a missing one is simply left out. */
function edgeCity(request: NextRequest): string {
  const raw = request.headers.get("x-vercel-ip-city");
  if (!raw) return "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * Paths that require the analytics password. The detail endpoint is on the list
 * because gating only the page would be theatre: the page fetches /api/visit,
 * so anyone reading the markup could call it directly and get every city,
 * coordinate and event. The beacon's POST to /api/visit is deliberately not
 * gated — every visitor needs it — and /api/visit/summary stays public so the
 * footer chip can still show a total.
 */
function needsAnalyticsAuth(request: NextRequest): boolean {
  const { pathname } = request.nextUrl;
  if (pathname === "/analytics/login") return false;
  if (pathname === "/analytics" || pathname.startsWith("/analytics/")) return true;
  if (pathname === "/api/visit" || pathname === "/api/visit/") return request.method === "GET";
  // Reader feedback: anyone may POST from the feedback box; reading it (comments, emails) is private.
  if (pathname === "/api/feedback" || pathname === "/api/feedback/") return request.method === "GET";
  return false;
}

async function guardAnalytics(request: NextRequest): Promise<NextResponse | null> {
  if (!needsAnalyticsAuth(request)) return null;

  // No password configured means no way to get in. Refuse rather than fall open.
  if (!isAuthConfigured()) {
    return request.nextUrl.pathname.startsWith("/api/")
      ? NextResponse.json(
          { error: "Analytics is locked: ANALYTICS_PASSWORD is not set." },
          { status: 503 },
        )
      : NextResponse.redirect(new URL("/analytics/login?setup=1", request.nextUrl), 307);
  }

  if (await verifySessionValue(request.cookies.get(ANALYTICS_COOKIE)?.value)) return null;

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  }

  const login = new URL("/analytics/login", request.nextUrl);
  const from = request.nextUrl.pathname + request.nextUrl.search;
  if (from && from !== "/analytics") login.searchParams.set("from", from);
  return NextResponse.redirect(login, 307);
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const gated = await guardAnalytics(request);
  if (gated) return gated;

  // Logged with waitUntil so the scanner's own response is never held up by a
  // write, and so a store that is down or unset cannot break the request.
  if (isProbe(request.nextUrl.pathname)) {
    event.waitUntil(
      recordProbe({
        path: request.nextUrl.pathname,
        agent: request.headers.get("user-agent"),
        country: request.headers.get("x-vercel-ip-country") ?? "",
        city: edgeCity(request),
      }).catch(() => {
        // Probe logging is best-effort; it must never surface to the caller.
      }),
    );
  }

  const siteUrl = getSiteUrl();
  const primaryHost = getSiteHostname();
  const host = request.headers.get("host")?.split(":")[0] ?? "";

  if (host === primaryHost) {
    return NextResponse.next();
  }

  const defaultHost = new URL(DEFAULT_SITE_URL).hostname;
  const isLegacyHost = (LEGACY_HOSTS as readonly string[]).includes(host);
  const isDefaultHostWithCustomPrimary = host === defaultHost && primaryHost !== defaultHost;

  if (isLegacyHost || isDefaultHostWithCustomPrimary) {
    const destination = new URL(request.nextUrl.pathname + request.nextUrl.search, siteUrl);
    return NextResponse.redirect(destination, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|branding/).*)"],
};
