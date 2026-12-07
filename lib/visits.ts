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
const LOG_MAX = 200;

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

async function pipeline(commands: string[][]): Promise<unknown[] | null> {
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
  const commands = [
    ["INCR", TOTAL_KEY],
    ["HINCRBY", COUNTRY_KEY, country, "1"],
  ];
  if (context?.referrer) commands.push(["HINCRBY", REFERRER_KEY, context.referrer, "1"]);
  if (context?.path) commands.push(["HINCRBY", PATH_KEY, context.path, "1"]);
  if (context?.device) commands.push(["HINCRBY", DEVICE_KEY, context.device, "1"]);
  if (location) {
    commands.push(["HINCRBY", LOCATION_KEY, location, "1"]);
    if (geo) {
      // "lat,lon" rounded to ~11km; last write wins, which is fine for a pin.
      commands.push(["HSET", GEO_KEY, location, geo]);
    }
  }
  if (visitorHash) {
    commands.push(["PFADD", UNIQUE_KEY, visitorHash]);
  }
  // Rolling event log: when, where and how they arrived — never who.
  // "ts|country|region|city|referrer|path|device"; older 4-field rows still parse.
  const where = location ?? `${country}||`;
  const how = [context?.referrer ?? "", context?.path ?? "", context?.device ?? ""].join("|");
  commands.push(["LPUSH", LOG_KEY, `${Date.now()}|${where}|${how}`]);
  commands.push(["LTRIM", LOG_KEY, "0", String(LOG_MAX - 1)]);
  return pipeline(commands);
}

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

export async function readStats(): Promise<VisitStats | null> {
  const results = await pipeline([
    ["GET", TOTAL_KEY],
    ["HGETALL", COUNTRY_KEY],
    ["HGETALL", LOCATION_KEY],
    ["PFCOUNT", UNIQUE_KEY],
    ["HGETALL", GEO_KEY],
    ["LRANGE", LOG_KEY, "0", "24"],
    ["HGETALL", REFERRER_KEY],
    ["HGETALL", PATH_KEY],
    ["HGETALL", DEVICE_KEY],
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
