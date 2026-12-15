import { NextResponse } from "next/server";

import {
  isConfigured,
  readProbes,
  readTrends,
  recordVital,
  readStats,
  recordView,
  recordVisit,
  type VisitContext,
} from "@/lib/visits";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const NOT_CONFIGURED = {
  error: "Visitor analytics is not configured. Set KV_REST_API_URL and KV_REST_API_TOKEN.",
};

/** ISO 3166-1 alpha-2, or "ZZ" when Vercel could not resolve the edge location. */
function resolveCountry(request: Request): string {
  const header = request.headers.get("x-vercel-ip-country")?.trim().toUpperCase();
  if (header && /^[A-Z]{2}$/.test(header)) return header;
  return "ZZ";
}

/** Strip the "|" separator and cap length so header values stay safe as hash-field segments. */
function segment(value: string | null, max: number): string {
  if (!value) return "";
  try {
    value = decodeURIComponent(value);
  } catch {
    // keep the raw value if it is not URI-encoded
  }
  return value.replaceAll("|", "/").trim().slice(0, max);
}

/**
 * "country|region|city" from Vercel's edge geo headers (x-vercel-ip-country-region
 * is the ISO 3166-2 subdivision, e.g. MO; x-vercel-ip-city is URL-encoded).
 * Returns undefined when nothing beyond the bare country is known.
 */
function resolveLocation(request: Request, country: string): string | undefined {
  const region = segment(request.headers.get("x-vercel-ip-country-region"), 8);
  const city = segment(request.headers.get("x-vercel-ip-city"), 64);
  if (!region && !city) return undefined;
  return `${country}|${region}|${city}`;
}

/**
 * Salted SHA-256 of the visitor IP, truncated for HyperLogLog membership.
 * The raw IP is never stored; without the salt the hash cannot be reversed
 * to an address by rainbow table.
 */
async function visitorHash(request: Request): Promise<string | undefined> {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim();
  if (!ip) return undefined;
  const salt = process.env.VISIT_HASH_SALT?.trim() || "ravindrassk-visit-salt";
  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest).slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * "lat,lon" from Vercel's edge, rounded to 1 decimal (~11km) so exact positions
 * are never stored.
 *
 * The headers are read as strings first on purpose: Number(null) is 0, not NaN,
 * so a missing header used to pass the isFinite check and pin the city to
 * 0,0 — in the Atlantic off Ghana — overwriting a coordinate that had been
 * recorded correctly on an earlier visit. Exact 0,0 is rejected for the same
 * reason; no real visitor resolves there.
 */
function resolveGeo(request: Request): string | undefined {
  const rawLat = request.headers.get("x-vercel-ip-latitude")?.trim();
  const rawLon = request.headers.get("x-vercel-ip-longitude")?.trim();
  if (!rawLat || !rawLon) return undefined;

  const lat = Number(rawLat);
  const lon = Number(rawLon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return undefined;
  if (Math.abs(lat) > 85 || Math.abs(lon) > 180) return undefined;
  if (lat === 0 && lon === 0) return undefined;

  return `${lat.toFixed(1)},${lon.toFixed(1)}`;
}

/**
 * Bare hostname of an external referrer, or "direct". The beacon sends
 * document.referrer in its body, because the Referer header on its own fetch is
 * the page the visitor is already on, not where they came from. Treated as
 * untrusted: anything that is not a parseable URL on another host is "direct".
 */
function resolveReferrer(raw: unknown, request: Request): string {
  if (typeof raw !== "string" || !raw) return "direct";
  try {
    const host = new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
    if (!host) return "direct";
    const self = new URL(request.url).hostname.replace(/^www\./, "").toLowerCase();
    if (host === self) return "direct";
    return host.replaceAll("|", "/").slice(0, 80);
  } catch {
    return "direct";
  }
}

/** Landing path only — the query string is dropped, so nothing a visitor typed is stored. */
function resolvePath(raw: unknown): string {
  if (typeof raw !== "string" || !raw.startsWith("/")) return "/";
  const clean = raw.split(/[?#]/)[0].replaceAll("|", "/");
  if (clean.length <= 1) return "/";
  return clean.replace(/\/$/, "").slice(0, 80) || "/";
}

/**
 * The user agent is reduced to one of three words here and then discarded.
 * Keeping the raw string would turn the event log into a fingerprinting
 * surface without telling us anything more than "phone or not".
 */
function resolveDevice(request: Request): string {
  const ua = request.headers.get("user-agent")?.toLowerCase() ?? "";
  if (/ipad|tablet|playbook|silk/.test(ua)) return "tablet";
  if (/mobi|android|iphone|ipod/.test(ua)) return "mobile";
  return "desktop";
}

/**
 * Browser family from the agent. Order matters: every Chromium browser also
 * says "Chrome", and every one of them also says "Safari", so the specific
 * names have to be ruled out first. Only the family name is ever stored.
 */
function resolveBrowser(request: Request): string {
  const ua = request.headers.get("user-agent") ?? "";
  if (/Edg\//i.test(ua)) return "Edge";
  if (/OPR\/|Opera/i.test(ua)) return "Opera";
  if (/SamsungBrowser/i.test(ua)) return "Samsung Internet";
  if (/Firefox\/|FxiOS/i.test(ua)) return "Firefox";
  if (/CriOS/i.test(ua)) return "Chrome";
  if (/Chrome\//i.test(ua)) return "Chrome";
  if (/Safari\//i.test(ua)) return "Safari";
  return "Other";
}

/** Operating-system family, same rules: a label, never the agent itself. */
function resolveOs(request: Request): string {
  const ua = request.headers.get("user-agent") ?? "";
  // iPadOS 13+ reports itself as a Mac, and is told apart by the touch points
  // the browser exposes, which a server never sees — so an iPad counts as Mac
  // here unless its agent still says iPad.
  if (/iPhone|iPod/i.test(ua)) return "iOS";
  if (/iPad/i.test(ua)) return "iPadOS";
  if (/Android/i.test(ua)) return "Android";
  if (/Windows NT/i.test(ua)) return "Windows";
  if (/Mac OS X|Macintosh/i.test(ua)) return "macOS";
  if (/CrOS/i.test(ua)) return "ChromeOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Other";
}

/**
 * ?ref= tag from the landing URL (share, linkedin-post, resume…). Only short slug-like
 * values are kept, so nothing a visitor typed into a URL can land in the store.
 */
function resolveCampaign(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const tag = raw.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9_-]{0,31}$/.test(tag) ? tag : undefined;
}

/** Pages that should not count as reading (the private dashboard itself). */
function isTrackable(path: string) {
  return !path.startsWith("/analytics");
}

export async function POST(request: Request) {
  if (!isConfigured()) {
    return NextResponse.json(NOT_CONFIGURED, { status: 503 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    // Older beacons send no body; the header-derived fields still stand up.
  }

  const country = resolveCountry(request);
  const path = resolvePath(body.path);
  const city = segment(request.headers.get("x-vercel-ip-city"), 64) || undefined;

  // A Core Web Vital measured in a real visitor's browser.
  if (body.kind === "vital") {
    const name = typeof body.name === "string" ? body.name.toUpperCase() : "";
    const value = Number(body.value);
    if (!isTrackable(path)) {
      return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
    }
    // An unknown metric or a nonsense value is dropped by recordVital, so a
    // forged body can add noise to one bucket at most and never a new key.
    await recordVital(name, value, path);
    return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
  }

  // In-site navigation after the landing: count the page view only.
  if (body.kind === "view") {
    if (!isTrackable(path)) return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
    // The beacon sets this once, on the second page of a session: the share of
    // sessions that never send it is the bounce rate.
    const viewed = await recordView(path, country, city, body.engaged === true);
    if (!viewed) return NextResponse.json({ error: "Unable to record view." }, { status: 502 });
    return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
  }

  const context: VisitContext = {
    referrer: resolveReferrer(body.ref, request),
    path,
    device: resolveDevice(request),
    browser: resolveBrowser(request),
    os: resolveOs(request),
    campaign: resolveCampaign(body.campaign),
  };

  if (isTrackable(path)) void recordView(path, country, city);
  const result = await recordVisit(
    country,
    resolveLocation(request, country),
    await visitorHash(request),
    resolveGeo(request),
    context,
  );
  if (!result) {
    return NextResponse.json({ error: "Unable to record visit." }, { status: 502 });
  }

  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}

/**
 * Detailed stats. The proxy (proxy.ts) requires the analytics cookie before a
 * request reaches this handler, so it is not public — the footer chip reads the
 * public /api/visit/summary instead.
 */
export async function GET() {
  if (!isConfigured()) {
    return NextResponse.json(NOT_CONFIGURED, { status: 503 });
  }

  // Both reads go out together: the probe log is a second namespace, not a
  // second round trip the dashboard should wait on serially.
  const [stats, probes, trends] = await Promise.all([readStats(), readProbes(), readTrends()]);
  if (!stats) {
    return NextResponse.json({ error: "Unable to read visitor stats." }, { status: 502 });
  }

  return NextResponse.json(
    { ...stats, probes: probes ?? undefined, trends: trends ?? undefined },
    { headers: { "cache-control": "no-store" } },
  );
}
