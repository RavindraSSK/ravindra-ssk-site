/**
 * Visitor counts backed by a Redis-compatible REST store (Vercel KV / Upstash).
 *
 * Talks to the REST endpoint over plain fetch so the site picks up no new
 * dependency. When the env vars are absent every helper reports "not
 * configured" rather than throwing, mirroring the contact route's behaviour.
 */

const TOTAL_KEY = "visits:total";
const COUNTRY_KEY = "visits:countries";
const LOCATION_KEY = "visits:locations";
const UNIQUE_KEY = "visits:unique";
const GEO_KEY = "visits:geo";
const LOG_KEY = "visits:log";
const REFERRER_KEY = "visits:referrers";
const PATH_KEY = "visits:paths";
const DEVICE_KEY = "visits:devices";
/** Page views per path (every route change, not just the landing page). */
const VIEWS_KEY = "visits:views";
/** "path|CC" → views, and "path|CC|City" → views: who reads which article. */
const VIEW_COUNTRY_KEY = "visits:views:country";
const VIEW_CITY_KEY = "visits:views:city";
/** "path|referrer-host" → landings: which source brought readers to which page. */
const LANDING_SOURCE_KEY = "visits:landing:source";
/** ?ref= tag on the landing URL (e.g. share, linkedin-post, resume) → landings. */
const CAMPAIGN_KEY = "visits:campaigns";
const LOG_MAX = 200;

/**
 * Automated probes, kept in their own namespace so they never reach the visit
 * counters. Scanners sweeping for /wp-admin or /ru/sitemap.xml are not
 * visitors, and counting them was inflating every number on the dashboard.
 *
 * These rows do keep the user agent, which ordinary visits deliberately never
 * do. The trade is deliberate: a scanner announcing itself as "python-requests"
 * or "GPTBot" is the only thing that answers "who is hitting my site", and a
 * request for a path that exists nowhere on the site is not a person reading it.
 */
/**
 * Per-day buckets, the thing cumulative counters cannot give: a trend.
 *
 * Fields are plain UTC "YYYY-MM-DD", so a range is a slice of sorted keys and
 * never a scan. Uniques need one HyperLogLog per day rather than a hash field,
 * because two visits by one person on one day must collapse to one — these
 * expire, since a 90-day window is all the dashboard offers.
 */
const DAY_VISITS_KEY = "visits:byday";
const DAY_VIEWS_KEY = "visits:byday:views";
const dayUniqueKey = (day: string) => `visits:byday:uniq:${day}`;
const DAY_UNIQUE_TTL = 60 * 60 * 24 * 120;

/**
 * Sessions that went past their landing page, bucketed by day like the rest.
 *
 * Daily rather than a single counter so the bounce rate can be read over the
 * same window as the chart. A lifetime counter could not: visits:total has
 * counted since launch while this has counted only since engagement shipped,
 * and dividing one by the other would quietly understate the bounce rate
 * forever.
 */
const DAY_ENGAGED_KEY = "visits:byday:engaged";

/** Browser and OS families, derived from the agent and stored as a label only. */
const BROWSER_KEY = "visits:browsers";
const OS_KEY = "visits:os";

/**
 * Core Web Vitals as fixed-width histograms: "<metric>|<bucket>" → count, where
 * bucket is the lower edge in metric units. A histogram rather than a running
 * mean because the number worth reading is p75, which a mean cannot recover and
 * which one slow outlier would otherwise hide.
 */
const VITALS_KEY = "visits:vitals";
const VITALS_PATH_KEY = "visits:vitals:paths";

export function utcDay(ts = Date.now()): string {
  return new Date(ts).toISOString().slice(0, 10);
}

const PROBE_PATH_KEY = "probes:paths";
const PROBE_AGENT_KEY = "probes:agents";
const PROBE_COUNTRY_KEY = "probes:countries";
const PROBE_LOG_KEY = "probes:log";
const PROBE_TOTAL_KEY = "probes:total";
const PROBE_LOG_MAX = 120;
/** Long enough to identify a crawler, short enough that one row cannot bloat the store. */
const AGENT_MAX = 180;

type StoreConfig = { url: string; token: string };

function getConfig(): StoreConfig | null {
  const url = process.env.KV_REST_API_URL?.trim();
  const token = process.env.KV_REST_API_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function isConfigured() {
  return getConfig() !== null;
}

export async function pipeline(commands: string[][]): Promise<unknown[] | null> {
  const config = getConfig();
  if (!config) return null;

  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });

  if (!response.ok) return null;

  const payload = (await response.json()) as Array<{ result?: unknown; error?: string }>;
  if (!Array.isArray(payload)) return null;
  return payload.map((entry) => entry?.result ?? null);
}

/** How the visit arrived: all three are already reduced by the caller. */
export type VisitContext = {
  /** Bare hostname of an external referrer, or "direct". Never a full URL. */
  referrer?: string;
  /** Landing path with the query string removed. */
  path?: string;
  /** "mobile" | "tablet" | "desktop" — the user agent is never stored. */
  device?: string;
  /** "Chrome", "Safari", … — a family name derived from the agent, never the agent. */
  browser?: string;
  /** "Windows", "iOS", … — likewise a family name only. */
  os?: string;
  /** Sanitised ?ref= tag from the landing URL, if any. */
  campaign?: string;
};

/**
 * location: "country|region|city" with empty segments allowed, e.g. "US|MO|St. Louis".
 * visitorHash: salted hash of the visitor IP (never the raw IP) — fed to a
 * HyperLogLog so unique-visitor counts cost ~12KB total regardless of traffic.
 * context: referrer host, landing path and device class, each already capped
 * and sanitised — the raw user agent and query string never reach the store.
 */
export async function recordVisit(
  country: string,
  location?: string,
  visitorHash?: string,
  geo?: string,
  context?: VisitContext,
) {
  const today = utcDay();
  const commands = [
    ["INCR", TOTAL_KEY],
    ["HINCRBY", COUNTRY_KEY, country, "1"],
    ["HINCRBY", DAY_VISITS_KEY, today, "1"],
  ];
  if (context?.referrer) commands.push(["HINCRBY", REFERRER_KEY, context.referrer, "1"]);
  if (context?.path) commands.push(["HINCRBY", PATH_KEY, context.path, "1"]);
  if (context?.device) commands.push(["HINCRBY", DEVICE_KEY, context.device, "1"]);
  if (context?.browser) commands.push(["HINCRBY", BROWSER_KEY, context.browser, "1"]);
  if (context?.os) commands.push(["HINCRBY", OS_KEY, context.os, "1"]);
  if (context?.path && context.referrer) {
    commands.push(["HINCRBY", LANDING_SOURCE_KEY, `${context.path}|${context.referrer}`, "1"]);
  }
  if (context?.campaign) commands.push(["HINCRBY", CAMPAIGN_KEY, context.campaign, "1"]);
  if (location) {
    commands.push(["HINCRBY", LOCATION_KEY, location, "1"]);
    if (geo) {
      // "lat,lon" rounded to ~11km; last write wins, which is fine for a pin.
      commands.push(["HSET", GEO_KEY, location, geo]);
    }
  }
  if (visitorHash) {
    commands.push(["PFADD", UNIQUE_KEY, visitorHash]);
    // Same visitor, same day, counted once — which is what a daily unique means.
    commands.push(["PFADD", dayUniqueKey(today), visitorHash]);
    commands.push(["EXPIRE", dayUniqueKey(today), String(DAY_UNIQUE_TTL)]);
  }
  // Rolling event log: when, where and how they arrived — never who.
  // "ts|country|region|city|referrer|path|device"; older 4-field rows still parse.
  const where = location ?? `${country}||`;
  const how = [context?.referrer ?? "", context?.path ?? "", context?.device ?? ""].join("|");
  commands.push(["LPUSH", LOG_KEY, `${Date.now()}|${where}|${how}`]);
  commands.push(["LTRIM", LOG_KEY, "0", String(LOG_MAX - 1)]);
  return pipeline(commands);
}

/**
 * One page view: which page, from which country and city. Three counters, no event row,
 * so per-article reading costs the store almost nothing.
 */
export async function recordView(path: string, country: string, city?: string, engaged = false) {
  const commands = [
    ["HINCRBY", VIEWS_KEY, path, "1"],
    ["HINCRBY", VIEW_COUNTRY_KEY, `${path}|${country}`, "1"],
    ["HINCRBY", DAY_VIEWS_KEY, utcDay(), "1"],
  ];
  if (city) commands.push(["HINCRBY", VIEW_CITY_KEY, `${path}|${country}|${city}`, "1"]);
  // Counted once per session, on the second page: the share of sessions that
  // never get here is the bounce rate.
  if (engaged) commands.push(["HINCRBY", DAY_ENGAGED_KEY, utcDay(), "1"]);
  return pipeline(commands);
}

/** Thresholds Google uses for "good / needs improvement / poor", in metric units. */
export const VITAL_LIMITS: Record<string, { good: number; poor: number; unit: "ms" | "score" }> = {
  LCP: { good: 2500, poor: 4000, unit: "ms" },
  INP: { good: 200, poor: 500, unit: "ms" },
  CLS: { good: 0.1, poor: 0.25, unit: "score" },
  FCP: { good: 1800, poor: 3000, unit: "ms" },
  TTFB: { good: 800, poor: 1800, unit: "ms" },
};

/**
 * Bucket width per metric, chosen so p75 lands within a bucket of the truth:
 * 100ms for the millisecond metrics, 0.01 for the unitless CLS score.
 */
function vitalBucket(name: string, value: number): number {
  const width = VITAL_LIMITS[name]?.unit === "score" ? 0.01 : 100;
  const capped = Math.min(value, width * 150);
  return Math.max(0, Math.floor(capped / width) * width);
}

export async function recordVital(name: string, value: number, path?: string) {
  if (!VITAL_LIMITS[name] || !Number.isFinite(value) || value < 0) return null;
  const bucket = vitalBucket(name, value);
  const key = VITAL_LIMITS[name].unit === "score" ? bucket.toFixed(2) : String(bucket);
  const commands = [["HINCRBY", VITALS_KEY, `${name}|${key}`, "1"]];
  if (path) commands.push(["HINCRBY", VITALS_PATH_KEY, `${name}|${path}`, "1"]);
  return pipeline(commands);
}

/** Per-page readership: views plus the top countries, cities and sources for that page. */
export type PageReadership = {
  path: string;
  views: number;
  countries: VisitTally[];
  cities: VisitTally[];
  sources: VisitTally[];
};

export type VisitLocation = {
  country: string;
  region: string;
  city: string;
  count: number;
  lat?: number;
  lon?: number;
};

export type VisitEvent = {
  ts: number;
  country: string;
  region: string;
  city: string;
  referrer?: string;
  path?: string;
  device?: string;
};

export type VisitTally = { label: string; count: number };

export type VisitStats = {
  total: number;
  uniques: number;
  countries: Array<{ code: string; count: number }>;
  locations: VisitLocation[];
  events: VisitEvent[];
  referrers: VisitTally[];
  paths: VisitTally[];
  devices: VisitTally[];
  reading: PageReadership[];
  campaigns: VisitTally[];
};

/** HGETALL arrives as a flat [field, value, ...] array. */
function toTallies(raw: unknown): VisitTally[] {
  const flat = Array.isArray(raw) ? (raw as unknown[]) : [];
  const out: VisitTally[] = [];
  for (let i = 0; i < flat.length - 1; i += 2) {
    const label = String(flat[i]);
    const count = Number(flat[i + 1]) || 0;
    if (label && count > 0) out.push({ label, count });
  }
  return out.sort((a, b) => b.count - a.count);
}

/** Group "path|…" tallies under their path. The path is always the first segment. */
function groupByPath(raw: unknown, labelFrom: (rest: string[]) => string) {
  const grouped = new Map<string, VisitTally[]>();
  for (const { label, count } of toTallies(raw)) {
    const [path, ...rest] = label.split("|");
    if (!path) continue;
    const list = grouped.get(path) ?? [];
    list.push({ label: labelFrom(rest), count });
    grouped.set(path, list);
  }
  return grouped;
}

function buildReadership(views: unknown, countries: unknown, cities: unknown, sources: unknown): PageReadership[] {
  const byCountry = groupByPath(countries, ([code]) => code ?? "ZZ");
  const byCity = groupByPath(cities, ([code, city]) => `${city ?? ""}, ${code ?? ""}`);
  const bySource = groupByPath(sources, ([host]) => host ?? "direct");
  return toTallies(views)
    .slice(0, 20)
    .map(({ label: path, count }) => ({
      path,
      views: count,
      countries: (byCountry.get(path) ?? []).slice(0, 5),
      cities: (byCity.get(path) ?? []).slice(0, 5),
      sources: (bySource.get(path) ?? []).slice(0, 4),
    }));
}

export async function readStats(): Promise<VisitStats | null> {
  const results = await pipeline([
    ["GET", TOTAL_KEY],
    ["HGETALL", COUNTRY_KEY],
    ["HGETALL", LOCATION_KEY],
    ["PFCOUNT", UNIQUE_KEY],
    ["HGETALL", GEO_KEY],
    // The whole kept window, not the first 25: the console filters this feed
    // down to one country, and often one city, so a short slice would show
    // nothing for anywhere but the busiest few places.
    ["LRANGE", LOG_KEY, "0", String(LOG_MAX - 1)],
    ["HGETALL", REFERRER_KEY],
    ["HGETALL", PATH_KEY],
    ["HGETALL", DEVICE_KEY],
    ["HGETALL", VIEWS_KEY],
    ["HGETALL", VIEW_COUNTRY_KEY],
    ["HGETALL", VIEW_CITY_KEY],
    ["HGETALL", LANDING_SOURCE_KEY],
    ["HGETALL", CAMPAIGN_KEY],
  ]);
  if (!results) return null;

  const total = Number(results[0] ?? 0) || 0;
  const uniques = Number(results[3] ?? 0) || 0;

  // HGETALL comes back as a flat [field, value, field, value, ...] array.
  const flat = Array.isArray(results[1]) ? (results[1] as unknown[]) : [];
  const countries: Array<{ code: string; count: number }> = [];
  for (let i = 0; i < flat.length - 1; i += 2) {
    const code = String(flat[i]);
    const count = Number(flat[i + 1]) || 0;
    if (code && count > 0) countries.push({ code, count });
  }
  countries.sort((a, b) => b.count - a.count);

  const geoFlat = Array.isArray(results[4]) ? (results[4] as unknown[]) : [];
  const geoByLocation = new Map<string, string>();
  for (let i = 0; i < geoFlat.length - 1; i += 2) {
    geoByLocation.set(String(geoFlat[i]), String(geoFlat[i + 1]));
  }

  const locFlat = Array.isArray(results[2]) ? (results[2] as unknown[]) : [];
  const locations: VisitLocation[] = [];
  for (let i = 0; i < locFlat.length - 1; i += 2) {
    const field = String(locFlat[i]);
    const [country = "", region = "", city = ""] = field.split("|");
    const count = Number(locFlat[i + 1]) || 0;
    if (!country || count <= 0) continue;
    const entry: VisitLocation = { country, region, city, count };
    const geo = geoByLocation.get(field);
    if (geo) {
      const [lat, lon] = geo.split(",").map(Number);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        entry.lat = lat;
        entry.lon = lon;
      }
    }
    locations.push(entry);
  }
  locations.sort((a, b) => b.count - a.count);

  const logRaw = Array.isArray(results[5]) ? (results[5] as unknown[]) : [];
  const events: VisitEvent[] = [];
  for (const raw of logRaw) {
    // Rows written before referrer tracking have only the first four fields.
    const [ts, country = "", region = "", city = "", referrer = "", path = "", device = ""] =
      String(raw).split("|");
    const time = Number(ts);
    if (!Number.isFinite(time) || !country) continue;
    const event: VisitEvent = { ts: time, country, region, city };
    if (referrer) event.referrer = referrer;
    if (path) event.path = path;
    if (device) event.device = device;
    events.push(event);
  }

  return {
    total,
    uniques,
    countries,
    locations,
    events,
    referrers: toTallies(results[6]),
    paths: toTallies(results[7]),
    devices: toTallies(results[8]),
    reading: buildReadership(results[9], results[10], results[11], results[12]),
    campaigns: toTallies(results[13]),
  };
}

/**
 * Cheap public read for the footer chip: the running total and how many
 * countries it has seen, and nothing else. The detailed stats sit behind the
 * analytics password, so the footer must not call readStats.
 */
export async function readSummary(): Promise<{ total: number; countries: number } | null> {
  const results = await pipeline([
    ["GET", TOTAL_KEY],
    ["HLEN", COUNTRY_KEY],
  ]);
  if (!results) return null;
  return {
    total: Number(results[0] ?? 0) || 0,
    countries: Number(results[1] ?? 0) || 0,
  };
}

/**
 * Trims a user agent to something storable: control characters removed, the
 * field separator removed so one row cannot forge extra columns, and capped.
 * The string still arrives from the caller, so it is attacker-controlled and
 * is only ever rendered as text.
 */
function cleanAgent(raw: string | null | undefined): string {
  if (!raw) return "";
  const flat = raw.replace(/[\u0000-\u001f\u007f|]/g, " ").replace(/\s+/g, " ").trim();
  return flat.length > AGENT_MAX ? `${flat.slice(0, AGENT_MAX)}…` : flat;
}

export type ProbeContext = {
  path: string;
  agent?: string | null;
  country?: string;
  city?: string;
};

/**
 * One automated probe. Separate from recordVisit on purpose: nothing here
 * touches visits:*, so the dashboard's totals stay a count of real page loads.
 */
export async function recordProbe({ path, agent, country, city }: ProbeContext) {
  const ua = cleanAgent(agent) || "(no user agent)";
  const where = [country ?? "", city ?? ""].filter(Boolean).join(" ");
  return pipeline([
    ["INCR", PROBE_TOTAL_KEY],
    ["HINCRBY", PROBE_PATH_KEY, path, "1"],
    ["HINCRBY", PROBE_AGENT_KEY, ua, "1"],
    ...(country ? [["HINCRBY", PROBE_COUNTRY_KEY, country, "1"]] : []),
    ["LPUSH", PROBE_LOG_KEY, `${Date.now()}|${path}|${ua}|${where}`],
    ["LTRIM", PROBE_LOG_KEY, "0", String(PROBE_LOG_MAX - 1)],
  ]);
}

export type DayPoint = { day: string; visits: number; views: number; uniques: number; engaged: number };
export type VitalSummary = {
  name: string;
  p75: number;
  samples: number;
  good: number;
  needsWork: number;
  poor: number;
  unit: "ms" | "score";
};
export type TrendStats = {
  days: DayPoint[];
  browsers: VisitTally[];
  os: VisitTally[];
  vitals: VitalSummary[];
};

/** The last n UTC days, oldest first, including today. */
function recentDays(n: number): string[] {
  const out: string[] = [];
  const today = Date.now();
  for (let i = n - 1; i >= 0; i--) out.push(utcDay(today - i * 86_400_000));
  return out;
}

/**
 * The 75th percentile from a bucketed histogram: walk the buckets in order
 * until three quarters of the samples are behind you. Resolution is one bucket
 * width, which is the trade a histogram makes for not storing every sample.
 */
function percentile75(buckets: Array<[number, number]>): number {
  const total = buckets.reduce((sum, [, count]) => sum + count, 0);
  if (total === 0) return 0;
  const target = total * 0.75;
  let seen = 0;
  for (const [edge, count] of buckets.sort((a, b) => a[0] - b[0])) {
    seen += count;
    if (seen >= target) return edge;
  }
  return buckets[buckets.length - 1]?.[0] ?? 0;
}

function summariseVitals(raw: unknown): VitalSummary[] {
  const byMetric = new Map<string, Array<[number, number]>>();
  for (const { label, count } of toTallies(raw)) {
    const [name, edge] = label.split("|");
    if (!name || !VITAL_LIMITS[name] || edge === undefined) continue;
    const value = Number(edge);
    if (!Number.isFinite(value)) continue;
    if (!byMetric.has(name)) byMetric.set(name, []);
    byMetric.get(name)!.push([value, count]);
  }

  const out: VitalSummary[] = [];
  for (const [name, buckets] of byMetric) {
    const { good, poor, unit } = VITAL_LIMITS[name];
    let g = 0, n = 0, p = 0;
    for (const [edge, count] of buckets) {
      if (edge < good) g += count;
      else if (edge < poor) n += count;
      else p += count;
    }
    out.push({
      name,
      p75: percentile75(buckets),
      samples: g + n + p,
      good: g,
      needsWork: n,
      poor: p,
      unit,
    });
  }
  // Report in the order a reader scans them, not whichever arrived first.
  const order = Object.keys(VITAL_LIMITS);
  return out.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
}

/**
 * Everything that is per-day or newly derived, read in one round trip.
 * Separate from readStats so the cumulative panels keep working untouched
 * when this returns nothing.
 */
export async function readTrends(days = 90): Promise<TrendStats | null> {
  const wanted = recentDays(Math.min(Math.max(days, 1), 180));
  const results = await pipeline([
    ["HGETALL", DAY_VISITS_KEY],
    ["HGETALL", DAY_VIEWS_KEY],
    ["HGETALL", DAY_ENGAGED_KEY],
    ["HGETALL", BROWSER_KEY],
    ["HGETALL", OS_KEY],
    ["HGETALL", VITALS_KEY],
    ...wanted.map((day) => ["PFCOUNT", dayUniqueKey(day)]),
  ]);
  if (!results) return null;

  const asMap = (raw: unknown) => {
    const flat = Array.isArray(raw) ? (raw as unknown[]) : [];
    const map = new Map<string, number>();
    for (let i = 0; i < flat.length - 1; i += 2) map.set(String(flat[i]), Number(flat[i + 1]) || 0);
    return map;
  };
  const visitsByDay = asMap(results[0]);
  const viewsByDay = asMap(results[1]);
  const engagedByDay = asMap(results[2]);

  return {
    days: wanted.map((day, i) => ({
      day,
      visits: visitsByDay.get(day) ?? 0,
      views: viewsByDay.get(day) ?? 0,
      uniques: Number(results[6 + i] ?? 0) || 0,
      engaged: engagedByDay.get(day) ?? 0,
    })),
    browsers: toTallies(results[3]),
    os: toTallies(results[4]),
    vitals: summariseVitals(results[5]),
  };
}

export type ProbeEvent = { ts: number; path: string; agent: string; where: string };
export type ProbeStats = {
  total: number;
  paths: Array<{ label: string; count: number }>;
  agents: Array<{ label: string; count: number }>;
  countries: Array<{ label: string; count: number }>;
  events: ProbeEvent[];
};

export async function readProbes(): Promise<ProbeStats | null> {
  const results = await pipeline([
    ["GET", PROBE_TOTAL_KEY],
    ["HGETALL", PROBE_PATH_KEY],
    ["HGETALL", PROBE_AGENT_KEY],
    ["HGETALL", PROBE_COUNTRY_KEY],
    ["LRANGE", PROBE_LOG_KEY, "0", String(PROBE_LOG_MAX - 1)],
  ]);
  if (!results) return null;

  const logRaw = Array.isArray(results[4]) ? (results[4] as unknown[]) : [];
  const events: ProbeEvent[] = [];
  for (const raw of logRaw) {
    const [ts, path = "", agent = "", where = ""] = String(raw).split("|");
    const time = Number(ts);
    if (!Number.isFinite(time) || !path) continue;
    events.push({ ts: time, path, agent, where });
  }

  return {
    total: Number(results[0] ?? 0) || 0,
    paths: toTallies(results[1]),
    agents: toTallies(results[2]),
    countries: toTallies(results[3]),
    events,
  };
}
