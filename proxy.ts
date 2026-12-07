import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { ANALYTICS_COOKIE, isAuthConfigured, verifySessionValue } from "@/lib/analytics-auth";
import { DEFAULT_SITE_URL, getSiteHostname, getSiteUrl, LEGACY_HOSTS } from "@/lib/site-url";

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

export async function proxy(request: NextRequest) {
  const gated = await guardAnalytics(request);
  if (gated) return gated;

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
