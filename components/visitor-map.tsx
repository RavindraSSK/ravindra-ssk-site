"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { FeedbackPanel } from "@/components/feedback-panel";
import { countryLabel, lookupCountry } from "@/lib/country-centroids";
import { REGION_PINS } from "@/lib/geo-project";
import { COUNTRY_BY_CODE, MAP_H, MAP_W, WORLD_COUNTRIES, projectLatLon } from "@/lib/world-paths";

const POLL_MS = 15_000;
const STAGE_RATIO = MAP_W / MAP_H;

/** Origin node the connection beams converge on (St. Louis, MO). */
const HUB = projectLatLon(38.63, -90.2);

type Location = { country: string; region: string; city: string; count: number; lat?: number; lon?: number };
type VisitEvent = {
  ts: number;
  country: string;
  region: string;
  city: string;
  referrer?: string;
  path?: string;
  device?: string;
};
type Tally = { label: string; count: number };
type Stats = {
  total: number;
  uniques?: number;
  countries: Array<{ code: string; count: number }>;
  locations?: Location[];
  events?: VisitEvent[];
  referrers?: Tally[];
  paths?: Tally[];
  devices?: Tally[];
  reading?: Array<{ path: string; views: number; countries: Tally[]; cities: Tally[]; sources: Tally[] }>;
  campaigns?: Tally[];
  probes?: {
    total: number;
    paths: Tally[];
    agents: Tally[];
    countries: Tally[];
    events: Array<{ ts: number; path: string; agent: string; where: string }>;
  };
  trends?: {
    days: Array<{ day: string; visits: number; views: number; uniques: number; engaged: number }>;
    browsers: Tally[];
    os: Tally[];
    vitals: Array<{
      name: string;
      p75: number;
      samples: number;
      good: number;
      needsWork: number;
      poor: number;
      unit: "ms" | "score";
    }>;
  };
};

const RANGES = [
  { label: "7d", days: 7 },
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
] as const;

/**
 * Visits, views and uniques per day, with a range picker.
 *
 * The one thing a cumulative counter cannot answer — is this growing, did that
 * post land — needs a shape, not a number, so this is drawn rather than
 * tallied. Bars are visits; the line is unique visitors over the same days.
 */
function TrendChart({ days }: { days: NonNullable<Stats["trends"]>["days"] }) {
  const [range, setRange] = useState<number>(30);
  const window = days.slice(-range);
  // Visits alone set the scale, and uniques share it. Two things follow: the
  // bars use the full height instead of being squashed by a page-view peak
  // they do not draw, and the uniques line can never ride above the bars —
  // which it did on its own axis, implying more unique people than visits.
  const peak = window.reduce((max, d) => Math.max(max, d.visits), 0);
  const totalVisits = window.reduce((sum, d) => sum + d.visits, 0);
  const totalViews = window.reduce((sum, d) => sum + d.views, 0);
  const peakUnique = peak || 1;
  const totalEngaged = window.reduce((sum, d) => sum + d.engaged, 0);
  // Both read over the same window as the bars, from buckets that started on
  // the same day, so neither can be skewed by counters of different ages.
  const bounce = totalVisits ? Math.round(100 - Math.min(100, (totalEngaged / totalVisits) * 100)) : null;
  const perSession = totalVisits ? (totalViews / totalVisits).toFixed(1) : null;

  // A day with no visits is a real zero, not missing data, so an empty window
  // means nothing has been bucketed yet rather than a quiet week.
  const anyData = window.some((d) => d.visits || d.views || d.uniques);

  const w = 720;
  const h = 150;
  const step = w / Math.max(window.length, 1);
  const barW = Math.max(1, step * 0.62);
  const line = window
    .map((d, i) => `${(i * step + step / 2).toFixed(1)},${(h - (d.uniques / peakUnique) * h * 0.85).toFixed(1)}`)
    .join(" ");

  return (
    <section className="vmap-trend">
      <header className="vmap-trend__head">
        <h2 className="vmap-panel__title">Traffic over time</h2>
        <div className="vmap-trend__ranges" role="group" aria-label="Date range">
          {RANGES.map(({ label, days: n }) => (
            <button
              key={label}
              type="button"
              className={n === range ? "is-active" : undefined}
              aria-pressed={n === range}
              onClick={() => setRange(n)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {anyData ? (
        <>
          <p className="vmap-trend__summary">
            {`> ${totalVisits.toLocaleString()} visits · ${totalViews.toLocaleString()} page views`}
            {bounce !== null ? ` · ${bounce}% bounce · ${perSession} pages per session` : ""}
            {` · last ${range} days`}
          </p>
          <svg
            className="vmap-trend__svg"
            viewBox={`0 0 ${w} ${h}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={`Visits per day over the last ${range} days, peaking at ${peak}`}
          >
            {window.map((d, i) => (
              <rect
                key={d.day}
                className="vmap-trend__bar"
                x={i * step + (step - barW) / 2}
                y={h - (peak ? (d.visits / peak) * h * 0.85 : 0)}
                width={barW}
                height={peak ? (d.visits / peak) * h * 0.85 : 0}
              >
                <title>{`${d.day} — ${d.visits} visits, ${d.views} views, ${d.uniques} unique`}</title>
              </rect>
            ))}
            {peak > 0 ? <polyline className="vmap-trend__line" points={line} /> : null}
          </svg>
          <p className="vmap-trend__axis">
            <span>{window[0]?.day}</span>
            <span className="vmap-trend__legend">▇ visits · ╱ unique visitors</span>
            <span>{window[window.length - 1]?.day}</span>
          </p>
        </>
      ) : (
        <p className="vmap-panel__empty">
          No daily history yet. Days are bucketed from the moment this ships, so the chart fills in from today — the
          totals above are all-time and were never stored with a date.
        </p>
      )}
    </section>
  );
}

/** Formats a vital the way its unit reads: 1.8 s, 120 ms, or a bare CLS score. */
function vitalValue(v: NonNullable<Stats["trends"]>["vitals"][number]): string {
  if (v.unit === "score") return v.p75.toFixed(2);
  return v.p75 >= 1000 ? `${(v.p75 / 1000).toFixed(1)} s` : `${Math.round(v.p75)} ms`;
}

function VitalsPanel({ vitals }: { vitals: NonNullable<Stats["trends"]>["vitals"] }) {
  if (vitals.length === 0) {
    return (
      <section className="vmap-panel vmap-panel--wide">
        <h2 className="vmap-panel__title">Speed · Core Web Vitals</h2>
        <p className="vmap-panel__empty">
          No measurements yet. These are taken in real visitors&rsquo; browsers, so the panel fills as people arrive.
        </p>
      </section>
    );
  }

  return (
    <section className="vmap-panel vmap-panel--wide">
      <h2 className="vmap-panel__title">Speed · Core Web Vitals (75th percentile)</h2>
      <div className="vmap-vitals">
        {vitals.map((v) => {
          const verdict = v.poor > v.samples * 0.25 ? "poor" : v.needsWork + v.poor > v.samples * 0.25 ? "warn" : "ok";
          return (
            <div className={`vmap-vital vmap-vital--${verdict}`} key={v.name}>
              <span className="vmap-vital__name">{v.name}</span>
              <span className="vmap-vital__value">{vitalValue(v)}</span>
              <span className="vmap-vital__bar" aria-hidden="true">
                <span className="vmap-vital__seg vmap-vital__seg--ok" style={{ flexGrow: v.good || 0 }} />
                <span className="vmap-vital__seg vmap-vital__seg--warn" style={{ flexGrow: v.needsWork || 0 }} />
                <span className="vmap-vital__seg vmap-vital__seg--poor" style={{ flexGrow: v.poor || 0 }} />
              </span>
              <span className="vmap-vital__note">
                {v.samples.toLocaleString()} samples ·{" "}
                {v.samples ? Math.round((v.good / v.samples) * 100) : 0}% good
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
type State =
  | { status: "loading" }
  | { status: "unconfigured"; message?: string }
  | { status: "error"; message?: string }
  | { status: "ready"; stats: Stats; fetchedAt: Date };

/** "linkedin.com" reads better as the platform that actually sent them. */
const REFERRER_LABELS: Record<string, string> = {
  direct: "Direct / bookmark",
  "linkedin.com": "LinkedIn",
  "lnkd.in": "LinkedIn",
  "google.com": "Google",
  "github.com": "GitHub",
  "t.co": "X / Twitter",
  "x.com": "X / Twitter",
  "instagram.com": "Instagram",
  "l.instagram.com": "Instagram",
  "facebook.com": "Facebook",
  "bing.com": "Bing",
  "duckduckgo.com": "DuckDuckGo",
  "chatgpt.com": "ChatGPT",
  "claude.ai": "Claude",
  "perplexity.ai": "Perplexity",
  "handshake.com": "Handshake",
  "joinhandshake.com": "Handshake",
};

function referrerLabel(host: string): string {
  return REFERRER_LABELS[host] ?? host;
}

/** A ranked bar list — the same shape the country and city lists already use. */
function TallyPanel({
  title,
  rows,
  empty,
  format = (label: string) => label,
}: {
  title: string;
  rows: Tally[];
  empty: string;
  format?: (label: string) => string;
}) {
  const peak = rows.reduce((max, row) => Math.max(max, row.count), 0) || 1;
  return (
    <section className="vmap-panel">
      <h2 className="vmap-panel__title">{title}</h2>
      {rows.length === 0 ? (
        <p className="vmap-panel__empty">{empty}</p>
      ) : (
        <ol className="vmap__rank" aria-label={title}>
          {rows.slice(0, 8).map(({ label, count }) => (
            <li key={label}>
              <span className="vmap__rank-name">{format(label)}</span>
              <span
                className="vmap__rank-bar"
                style={{ "--share": `${(count / peak) * 100}%` } as React.CSSProperties}
              />
              <span className="vmap__rank-count">{count.toLocaleString()}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/**
 * "Who reads what": each page with its views and where its readers are. Answers questions
 * like "which articles are Singapore readers using, and how did they find them?".
 */
function ReadershipPanel({ rows }: { rows: NonNullable<Stats["reading"]> }) {
  return (
    <section className="vmap-panel vmap-panel--wide">
      <h2 className="vmap-panel__title">Who reads what</h2>
      {rows.length === 0 ? (
        <p className="vmap-panel__empty">No page views recorded yet. This fills as readers move between pages.</p>
      ) : (
        <div className="vmap-reading" role="table" aria-label="Page views by page, country, city and source">
          <div className="vmap-reading__row vmap-reading__row--head" role="row">
            <span role="columnheader">Page</span>
            <span role="columnheader">Views</span>
            <span role="columnheader">Top countries</span>
            <span role="columnheader">Top cities</span>
            <span role="columnheader">Arrived from</span>
          </div>
          {rows.slice(0, 15).map((row) => (
            <div className="vmap-reading__row" role="row" key={row.path}>
              <span role="cell" className="vmap-reading__path" title={row.path}>
                {row.path === "/" ? "/ (home)" : row.path}
              </span>
              <span role="cell" className="vmap-reading__num">{row.views.toLocaleString()}</span>
              <span role="cell">{row.countries.map((c) => `${displayName(c.label)} ${c.count}`).join(" · ") || "—"}</span>
              <span role="cell">{row.cities.map((c) => `${c.label.replace(/^, /, "")} ${c.count}`).join(" · ") || "—"}</span>
              <span role="cell">{row.sources.map((c) => `${referrerLabel(c.label)} ${c.count}`).join(" · ") || "—"}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Who is behind a user agent, where the string says so plainly.
 *
 * Ordered most specific first: "Bytespider" must be checked before the generic
 * "bot", and Chrome appears inside almost every headless string, so it is last.
 * Anything unmatched is shown raw — an unrecognised agent is the interesting
 * case, and relabelling it "Unknown bot" would hide the one clue there is.
 */
const AGENT_SIGNATURES: Array<[RegExp, string]> = [
  [/GPTBot|OAI-SearchBot|ChatGPT-User/i, "OpenAI"],
  [/ClaudeBot|Claude-Web|anthropic-ai/i, "Anthropic"],
  [/Google-Extended|Googlebot|APIs-Google|AdsBot-Google/i, "Google"],
  [/bingbot|BingPreview|msnbot/i, "Microsoft Bing"],
  [/PerplexityBot/i, "Perplexity"],
  [/Applebot/i, "Apple"],
  [/YandexBot/i, "Yandex"],
  [/Baiduspider/i, "Baidu"],
  [/Bytespider|ByteDance/i, "ByteDance / TikTok"],
  [/PetalBot/i, "Huawei Petal"],
  [/AhrefsBot/i, "Ahrefs (SEO crawler)"],
  [/SemrushBot/i, "Semrush (SEO crawler)"],
  [/DotBot|MJ12bot|DataForSeoBot|BLEXBot|Barkrowler/i, "SEO / link crawler"],
  [/facebookexternalhit|meta-externalagent/i, "Meta"],
  [/Twitterbot/i, "X / Twitter"],
  [/LinkedInBot/i, "LinkedIn"],
  [/Slackbot/i, "Slack"],
  [/censys|zgrab|masscan|Nuclei|Nmap|sqlmap|WPScan|Expanse|InternetMeasurement/i, "Security scanner"],
  [/python-requests|aiohttp|httpx|urllib|Scrapy/i, "Python script"],
  [/curl|Wget|Go-http-client|libwww|Java\/|okhttp|axios|node-fetch/i, "Script / HTTP client"],
  [/HeadlessChrome|Puppeteer|Playwright|PhantomJS|Selenium/i, "Headless browser"],
  [/bot|crawler|spider|scrape/i, "Unnamed crawler"],
];

function identifyAgent(agent: string): string | null {
  for (const [re, who] of AGENT_SIGNATURES) {
    if (re.test(agent)) return who;
  }
  return null;
}

/**
 * Automated traffic: what swept the site, from where, and calling itself what.
 *
 * These requests never reach the visit counters, so nothing here is counted as
 * a reader. The point of the panel is the one question the visit log cannot
 * answer — who is hitting the site — which is why these rows, alone, keep the
 * user agent.
 */
function ProbePanel({ probes, now }: { probes: NonNullable<Stats["probes"]>; now: number }) {
  const [open, setOpen] = useState(false);
  const { total, paths, agents, events } = probes;

  if (total === 0) {
    return (
      <section className="vmap-panel vmap-panel--wide">
        <h2 className="vmap-panel__title">Automated probes</h2>
        <p className="vmap-panel__empty">
          Nothing yet. Scanner sweeps — /wp-admin, /.env, /ru/sitemap.xml and the like — are logged here with the
          name the scanner gives itself, and are never counted as visits.
        </p>
      </section>
    );
  }

  return (
    <section className="vmap-panel vmap-panel--wide vmap-probe">
      <h2 className="vmap-panel__title">
        Automated probes · {total.toLocaleString()} blocked from your counts
      </h2>

      <div className="vmap-probe__cols">
        <div>
          <h3 className="vmap-probe__sub">Who</h3>
          <ol className="vmap__rank">
            {agents.slice(0, 6).map(({ label, count }) => {
              const who = identifyAgent(label);
              const peak = agents[0]?.count || 1;
              return (
                <li key={label}>
                  <span className="vmap__rank-name" title={label}>
                    {who ? <strong className="vmap-probe__who">{who}</strong> : null}
                    <span className="vmap-probe__ua">{label}</span>
                  </span>
                  <span
                    className="vmap__rank-bar"
                    style={{ "--share": `${(count / peak) * 100}%` } as React.CSSProperties}
                  />
                  <span className="vmap__rank-count">{count.toLocaleString()}</span>
                </li>
              );
            })}
          </ol>
        </div>

        <div>
          <h3 className="vmap-probe__sub">What they asked for</h3>
          <ol className="vmap__rank">
            {paths.slice(0, 6).map(({ label, count }) => {
              const peak = paths[0]?.count || 1;
              return (
                <li key={label}>
                  <span className="vmap__rank-name" title={label}>
                    {label}
                  </span>
                  <span
                    className="vmap__rank-bar"
                    style={{ "--share": `${(count / peak) * 100}%` } as React.CSSProperties}
                  />
                  <span className="vmap__rank-count">{count.toLocaleString()}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <button type="button" className="vmap-table__more" onClick={() => setOpen((v) => !v)}>
        {open ? "[ hide the raw log ]" : `[ show the last ${Math.min(events.length, 40)} probes ]`}
      </button>

      {open ? (
        <div className="vmap__log vmap-probe__log" role="log" aria-label="Recent automated probes">
          {events.slice(0, 40).map(({ ts, path, agent, where }, i) => {
            const who = identifyAgent(agent);
            return (
              <p key={`${ts}-${path}-${i}`} className="vmap__log-line">
                {`> ${localStamp(ts, now)} ── probe ▸ ${path}${where ? ` · ${where}` : ""} · ${who ?? "unidentified"} · ${agent}`}
              </p>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}

type SortKey = "ts" | "place" | "country" | "path" | "source" | "device";

type TableRow = {
  key: string;
  ts: number;
  country: string;
  place: string;
  path: string;
  source: string;
  device: string;
};

const COLUMNS: Array<{ key: SortKey; label: string; numeric?: boolean }> = [
  { key: "ts", label: "Time", numeric: true },
  { key: "place", label: "City / state" },
  { key: "country", label: "Country" },
  { key: "path", label: "Page" },
  { key: "source", label: "Source" },
  { key: "device", label: "Device" },
];

const PAGE_SIZE = 25;

/**
 * Every recorded visit as a sortable, filterable table.
 *
 * The inbound log above it reads chronologically and shows a handful of lines,
 * which answers "who just arrived" but not "which page do Singapore visitors
 * open" or "show me every mobile visit". Sorting and filtering happen here, on
 * rows already in the browser, so neither costs a request.
 *
 * Its own component, with its own state, for two reasons: the map's early
 * returns sit above any hook that would hold sort or filter state, and the
 * fifteen-second poll replaces the parent's state object — holding the sort
 * here means a refresh never throws away the column the person chose.
 */
function VisitTable({
  events,
  now,
  selected,
  onPickCountry,
}: {
  events: VisitEvent[];
  now: number;
  selected: string | null;
  onPickCountry: (code: string) => void;
}) {
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "ts", dir: "desc" });
  const [filter, setFilter] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);

  const rows: TableRow[] = events.map((e, i) => ({
    key: `${e.ts}-${e.country}-${e.city}-${i}`,
    ts: e.ts,
    country: e.country,
    place: [e.city, e.region ? regionName(e.country, e.region) : ""].filter(Boolean).join(", "),
    path: e.path ?? "",
    source: e.referrer ? referrerLabel(e.referrer) : "",
    device: e.device ?? "",
  }));

  // One folded haystack per row, so "hyd", "mobile" and "linkedin" all hit.
  const needle = foldForSearch(filter.trim());
  const matched = needle
    ? rows.filter((r) =>
        foldForSearch([r.place, r.country, displayName(r.country), r.path, r.source, r.device].join(" ")).includes(
          needle,
        ),
      )
    : rows;

  const sorted = [...matched].sort((a, b) => {
    const dir = sort.dir === "asc" ? 1 : -1;
    if (sort.key === "ts") return (a.ts - b.ts) * dir;
    const av = sort.key === "country" ? displayName(a.country) : a[sort.key];
    const bv = sort.key === "country" ? displayName(b.country) : b[sort.key];
    // Blanks sort last whichever way the column points: a column of "—" at the
    // top is never what someone sorting by source or device is looking for.
    if (!av && bv) return 1;
    if (av && !bv) return -1;
    return av.localeCompare(bv) * dir || (b.ts - a.ts);
  });

  const page = sorted.slice(0, shown);
  const arrow = sort.dir === "asc" ? "▲" : "▼";

  const toggle = (key: SortKey) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : // Time starts newest-first; text columns start A→Z.
          { key, dir: key === "ts" ? "desc" : "asc" },
    );
    setShown(PAGE_SIZE);
  };

  return (
    <section className="vmap-table" aria-labelledby="vmap-table-title">
      <header className="vmap-table__head">
        <h2 className="vmap-panel__title" id="vmap-table-title">
          Visit log · query
        </h2>
        <label className="vmap-table__filter">
          <span className="vmap-table__prompt" aria-hidden="true">
            grep&nbsp;
          </span>
          <input
            type="search"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setShown(PAGE_SIZE);
            }}
            placeholder="city, country, page, source, device…"
            aria-label="Filter the visit log"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
        </label>
      </header>

      <div className="vmap-table__scroll">
        <table className="vmap-table__grid">
          <caption className="vmap-table__caption">
            Every recorded visit, newest first by default. Click a column to sort, or a country code to open it on the
            map.
          </caption>
          <thead>
            <tr>
              <th scope="col" className="vmap-table__idx" aria-label="Row number">
                #
              </th>
              {COLUMNS.map(({ key, label, numeric }) => (
                <th
                  scope="col"
                  key={key}
                  className={numeric ? "vmap-table__num" : undefined}
                  aria-sort={sort.key === key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                >
                  <button type="button" onClick={() => toggle(key)}>
                    {label}
                    <span className="vmap-table__arrow" aria-hidden="true">
                      {sort.key === key ? arrow : "·"}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {page.map((row, i) => (
              <tr key={row.key} className={selected && row.country === selected ? "vmap-table__row--lit" : undefined}>
                <td className="vmap-table__idx">{String(i + 1).padStart(3, "0")}</td>
                <td className="vmap-table__num" title={new Date(row.ts).toISOString()}>
                  {localStamp(row.ts, now)}
                  <span className="vmap-table__ago">{relativeAgo(row.ts, now)}</span>
                </td>
                <td>{row.place || <span className="vmap-table__blank">not recorded</span>}</td>
                <td>
                  <button
                    type="button"
                    className="vmap-table__cc"
                    onClick={() => onPickCountry(row.country)}
                    title={`Show ${displayName(row.country)} on the map`}
                  >
                    {row.country}
                  </button>
                  <span className="vmap-table__ccname">{displayName(row.country)}</span>
                </td>
                <td className="vmap-table__path" title={row.path || undefined}>
                  {row.path || <span className="vmap-table__blank">—</span>}
                </td>
                <td>{row.source || <span className="vmap-table__blank">—</span>}</td>
                <td>{row.device || <span className="vmap-table__blank">—</span>}</td>
              </tr>
            ))}
            {page.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length + 1} className="vmap-table__blank">
                  {rows.length === 0
                    ? "> no visits recorded yet — this table fills as people arrive"
                    : `> no rows match "${filter.trim()}"`}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <footer className="vmap-table__foot">
        <p className="vmap__log-line vmap__log-line--dim">
          {`> ${page.length.toLocaleString()} of ${sorted.length.toLocaleString()} rows${
            needle ? ` matching "${filter.trim()}"` : ""
          } · sorted by ${COLUMNS.find((c) => c.key === sort.key)?.label.toLowerCase()} ${arrow}`}
        </p>
        {shown < sorted.length ? (
          <button type="button" className="vmap-table__more" onClick={() => setShown((n) => n + PAGE_SIZE)}>
            [ load {Math.min(PAGE_SIZE, sorted.length - shown)} more ]
          </button>
        ) : null}
        {needle ? (
          <button type="button" className="vmap-table__more" onClick={() => setFilter("")}>
            [ clear filter ]
          </button>
        ) : null}
      </footer>
    </section>
  );
}

/** Pure I/O: resolves to the next view state, never touches React state itself. */
async function fetchState(): Promise<State> {
  try {
    const response = await fetch("/api/visit", { cache: "no-store" });
    if (response.status === 503) {
      const body = (await response.json()) as { error?: string };
      return { status: "unconfigured", message: body.error };
    }
    if (!response.ok) {
      return { status: "error", message: "Could not load visitor stats." };
    }
    return { status: "ready", stats: (await response.json()) as Stats, fetchedAt: new Date() };
  } catch {
    return { status: "error", message: "Could not reach the analytics endpoint." };
  }
}

/** Map position for a country: shape centroid, else projected reference point (covers SG, HK, …). */
function countryPoint(code: string): readonly [number, number] | null {
  const shape = COUNTRY_BY_CODE.get(code);
  if (shape) return shape.centroid;
  const centroid = lookupCountry(code);
  if (centroid) return projectLatLon(centroid.lat, centroid.lon);
  return null;
}

function displayName(code: string): string {
  return COUNTRY_BY_CODE.get(code)?.name ?? countryLabel(code);
}

/** Countries whose Natural Earth bbox frames badly (distant islands/territories). */
const ZOOM_OVERRIDES: Record<string, readonly [number, number, number, number]> = {
  // Continental US: Alaska + Hawaii stretch the bbox until the mainland is tiny.
  US: [24, -125, 49.5, -66.5],
  // European France (overseas territories pull the bbox to South America).
  FR: [41, -5.5, 51.5, 10],
  NL: [50.5, 3, 53.8, 7.5],
  NZ: [-47.5, 166, -34, 179],
};

/** viewBox framing a country, padded and widened to the stage aspect ratio. */
function zoomWindow(code: string): string {
  const override = ZOOM_OVERRIDES[code];
  const shape = COUNTRY_BY_CODE.get(code);
  let x1: number, y1: number, x2: number, y2: number;
  if (override) {
    const [s0, w0, n0, e0] = override;
    [x1, y1] = projectLatLon(n0, w0);
    [x2, y2] = projectLatLon(s0, e0);
  } else if (shape) {
    [x1, y1, x2, y2] = shape.bbox;
  } else {
    const point = countryPoint(code) ?? [MAP_W / 2, MAP_H / 2];
    x1 = point[0] - 30; y1 = point[1] - 16; x2 = point[0] + 30; y2 = point[1] + 16;
  }
  const padX = (x2 - x1) * 0.12 + 6;
  const padY = (y2 - y1) * 0.12 + 6;
  x1 -= padX; y1 -= padY; x2 += padX; y2 += padY;
  const w = x2 - x1;
  const h = y2 - y1;
  if (w / h > STAGE_RATIO) {
    const grow = (w / STAGE_RATIO - h) / 2;
    y1 -= grow; y2 += grow;
  } else {
    const grow = (h * STAGE_RATIO - w) / 2;
    x1 -= grow; x2 += grow;
  }
  return `${x1.toFixed(1)} ${y1.toFixed(1)} ${(x2 - x1).toFixed(1)} ${(y2 - y1).toFixed(1)}`;
}

/** Quadratic arc between two points, bowed upward like a flight path. */
function arcPath(a: readonly [number, number], b: readonly [number, number]): string {
  const [x1, y1] = a;
  const [x2, y2] = b;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const lift = Math.min(110, 25 + dist * 0.3);
  let px = -dy / dist;
  let py = dx / dist;
  if (py > 0) {
    px = -px;
    py = -py;
  }
  const cx = (x1 + x2) / 2 + px * lift;
  const cy = (y1 + y2) / 2 + py * lift;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function utcClock(date: Date) {
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

/** "14:31" in the viewer's timezone, with the date prefixed once it is not today. */
function localStamp(ts: number, now: number) {
  const d = new Date(ts);
  const time = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
  const sameDay = new Date(ts).toDateString() === new Date(now).toDateString();
  return sameDay ? time : `${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })} ${time}`;
}

function relativeAgo(ts: number, now: number) {
  const s = Math.max(0, Math.floor((now - ts) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

/** A dot on the drill map, before any label has been placed. */
type MapNode = {
  key: string;
  label: string;
  detail: string;
  count: number;
  x: number;
  y: number;
  r: number;
};

type PlacedLabel = MapNode & { lx: number; ly: number; anchor: "middle" | "start" | "end" };

type Box = { x: number; y: number; w: number; h: number };

function overlaps(a: Box, b: Box) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Places as many labels as will fit without any two touching.
 *
 * Nodes arrive sorted by visits, so the busiest city claims its spot first and
 * a one-visit town never covers it. Each node tries four positions — above,
 * below, right, left — and is simply left unlabelled if none is free; its name
 * is still reachable by pointing at it or searching. Drawing all of them, which
 * is what this replaces, turned a busy country into unreadable stacked text.
 *
 * Width is estimated from the character count rather than measured: measuring
 * needs the text in the document first, which would mean rendering every label
 * to decide which to keep. The estimate runs slightly wide, so labels end up
 * spaced a little more generously than strictly needed.
 */
function placeLabels(nodes: MapNode[], fontSize: number, gap: number): PlacedLabel[] {
  const taken: Box[] = [];
  const out: PlacedLabel[] = [];
  const height = fontSize * 1.15;
  const pad = fontSize * 0.25;

  for (const node of nodes) {
    const width = node.label.length * fontSize * 0.58 + fontSize * 0.5;
    const candidates: Array<{ lx: number; ly: number; anchor: PlacedLabel["anchor"] }> = [
      { lx: node.x, ly: node.y - node.r - gap, anchor: "middle" },
      { lx: node.x, ly: node.y + node.r + gap + fontSize * 0.8, anchor: "middle" },
      { lx: node.x + node.r + gap, ly: node.y + fontSize * 0.34, anchor: "start" },
      { lx: node.x - node.r - gap, ly: node.y + fontSize * 0.34, anchor: "end" },
    ];

    for (const c of candidates) {
      const left = c.anchor === "middle" ? c.lx - width / 2 : c.anchor === "start" ? c.lx : c.lx - width;
      const box: Box = {
        x: left - pad,
        y: c.ly - height + pad,
        w: width + pad * 2,
        h: height + pad * 2,
      };
      if (taken.some((t) => overlaps(t, box))) continue;
      taken.push(box);
      out.push({ ...node, ...c });
      break;
    }
  }

  return out;
}

/**
 * Region codes the edge has changed mid-collection, old code to current one.
 * Vercel began reporting Telangana as TS and later as TG, which split one state
 * into two rows in the state list and two spellings in the inbound log.
 */
const REGION_ALIASES: Record<string, string> = {
  "IN-TS": "IN-TG",
};

function canonicalRegion(country: string, region: string) {
  if (!region) return region;
  const aliased = REGION_ALIASES[`${country}-${region}`];
  return aliased ? aliased.slice(country.length + 1) : region;
}

/** The state's proper name where known, else its raw code. */
function regionName(country: string, region: string) {
  const code = canonicalRegion(country, region);
  return REGION_PINS[`${country}-${code}`]?.[2] ?? code;
}

/** Normalised for searching: case and accents folded, so "nandyal" finds "Nandyāl". */
function foldForSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function VisitorMap() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [selected, setSelected] = useState<string | null>(null);
  /** The dot being pointed at or tapped — drives the readout and its highlight. */
  const [active, setActive] = useState<MapNode | null>(null);
  const [query, setQuery] = useState("");
  /**
   * A city pinned by clicking its dot. Separate from `active`, which hovering
   * sets: if the feed followed the pointer it would rewrite itself on every
   * mouse move across the map.
   */
  const [focused, setFocused] = useState<MapNode | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  /**
   * Changes country and clears what belonged to the last one.
   *
   * Done here rather than in an effect watching `selected`: setState inside an
   * effect body triggers a second render pass for something already known at
   * the moment of the click, and the lint rule react-hooks/set-state-in-effect
   * rejects it. Declared after the setters it uses, which the
   * react-hooks/immutability rule requires.
   */
  const selectCountry = useCallback((code: string | null) => {
    setSelected(code);
    setActive(null);
    setFocused(null);
    setQuery("");
  }, []);

  useEffect(() => {
    let cancelled = false;

    const tick = () => {
      void fetchState().then((next) => {
        if (!cancelled) setState(next);
      });
    };

    tick();
    const timer = setInterval(tick, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  // Esc leaves the country drill-down from anywhere on the page.
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") selectCountry(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, selectCountry]);

  if (state.status === "loading") {
    return (
      <div className="vmap__note" role="status">
        <span className="vmap__cursor" aria-hidden="true" /> ESTABLISHING DATA-LINK…
      </div>
    );
  }

  if (state.status === "unconfigured") {
    return (
      <div className="vmap__note vmap__note--setup">
        <p>{state.message}</p>
        <p>
          Create a Vercel KV (or Upstash Redis) store, then add <code>KV_REST_API_URL</code> and{" "}
          <code>KV_REST_API_TOKEN</code> to this project&rsquo;s environment variables and redeploy.
        </p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="vmap__note" role="status">
        ▲ LINK DOWN — {state.message ?? "visitor data unavailable."} Retrying…
      </div>
    );
  }

  const { total, countries } = state.stats;
  const locations = state.stats.locations ?? [];
  const clock = utcClock(state.fetchedAt);
  const countByCode = new Map(countries.map((c) => [c.code, c.count]));
  const peak = countries.reduce((max, c) => Math.max(max, c.count), 0) || 1;
  const top = countries[0];

  // Drill-down: aggregate the selected country's visits by state/region.
  const drill = selected
    ? (() => {
        const inCountry = locations.filter((l) => l.country === selected);
        const byRegion = new Map<string, { count: number; cities: Map<string, number> }>();
        for (const l of inCountry) {
          const key = canonicalRegion(selected, l.region) || "??";
          const entry = byRegion.get(key) ?? { count: 0, cities: new Map<string, number>() };
          entry.count += l.count;
          if (l.city) entry.cities.set(l.city, (entry.cities.get(l.city) ?? 0) + l.count);
          byRegion.set(key, entry);
        }
        const regions = [...byRegion.entries()]
          .map(([code, { count, cities }]) => ({
            code,
            count,
            name: REGION_PINS[`${selected}-${code}`]?.[2] ?? code,
            pin: REGION_PINS[`${selected}-${code}`],
            topCity: [...cities.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "",
          }))
          .sort((a, b) => b.count - a.count);
        const countryTotal = countByCode.get(selected) ?? 0;
        const located = inCountry.reduce((sum, l) => sum + l.count, 0);

        // Preferred: exact-coordinate points (every country). Fallback: state
        // centroid pins for regions whose rows predate coordinate capture.
        //
        // One city can hold several stored rows: the edge has changed both its
        // region code (Telangana arrived as TS, later as TG) and its spelling
        // ("St Louis" and "St. Louis"), and each variant became its own row.
        // Left alone they draw as two dots with the same name on top of each
        // other. Fold on the city name with punctuation and case removed, keep
        // the coordinates of the largest contributor, and add the counts.
        const merged = new Map<
          string,
          { label: string; region: string; count: number; lat: number; lon: number; top: number }
        >();
        for (const l of inCountry) {
          if (l.lat === undefined || l.lon === undefined) continue;
          const name = l.city || l.region || "?";
          const key = foldForSearch(name).replace(/[^a-z0-9]/g, "") || `${l.lat},${l.lon}`;
          const entry = merged.get(key);
          if (!entry) {
            merged.set(key, { label: name, region: canonicalRegion(selected, l.region), count: l.count, lat: l.lat, lon: l.lon, top: l.count });
            continue;
          }
          entry.count += l.count;
          if (l.count > entry.top) {
            entry.top = l.count;
            entry.label = name;
            entry.region = canonicalRegion(selected, l.region);
            entry.lat = l.lat;
            entry.lon = l.lon;
          }
        }
        const points = [...merged.entries()].map(([key, m]) => ({
          key,
          label: m.label,
          detail: [m.label, REGION_PINS[`${selected}-${m.region}`]?.[2] ?? m.region].filter(Boolean).join(", "),
          count: m.count,
          lat: m.lat,
          lon: m.lon,
        }));
        const geoRegions = new Set(
          inCountry.filter((l) => l.lat !== undefined).map((l) => l.region || "??"),
        );
        const pinned = regions.filter((r) => r.pin && !geoRegions.has(r.code));
        return {
          regions,
          countryTotal,
          unlocated: Math.max(0, countryTotal - located),
          unpinnedCount: regions.filter((r) => !r.pin).reduce((sum, r) => sum + r.count, 0),
          pinned,
          points,
        };
      })()
    : null;
  const regionPeak = drill?.regions[0]?.count || 1;
  const viewBox = selected ? zoomWindow(selected) : `0 0 ${MAP_W} ${MAP_H}`;
  // Keep marks legible at any zoom: scale by window width.
  const zoomScale = selected ? Number(viewBox.split(" ")[2]) / MAP_W : 1;

  // Every mark on the drill map as one list, busiest first, so label placement
  // can give the crowded spots to the cities that matter most.
  const drillNodes: MapNode[] = (() => {
    if (!drill || !selected) return [];
    const cityPeak = drill.points[0] ? Math.max(...drill.points.map((pt) => pt.count)) : 1;
    const cities: MapNode[] = drill.points.map(({ key, label, detail, count, lat, lon }) => {
      const [x, y] = projectLatLon(lat, lon);
      return {
        key,
        label,
        detail: detail || label,
        count,
        x,
        y,
        r: (5 + Math.sqrt(count / cityPeak) * 9) * zoomScale,
      };
    });
    const states: MapNode[] = drill.pinned.map(({ code, count, name, pin, topCity }) => {
      const [x, y] = projectLatLon(pin![0], pin![1]);
      return {
        key: `region-${code}`,
        label: code,
        detail: `${name}${topCity ? ` · top city ${topCity}` : ""}`,
        count,
        x,
        y,
        r: (5 + Math.sqrt(count / regionPeak) * 9) * zoomScale,
      };
    });
    return [...cities, ...states].sort((a, b) => b.count - a.count);
  })();

  const trimmedQuery = query.trim();
  const matchedKeys = new Set(
    trimmedQuery
      ? drillNodes
          .filter((n) => foldForSearch(`${n.label} ${n.detail}`).includes(foldForSearch(trimmedQuery)))
          .map((n) => n.key)
      : [],
  );

  const labelSize = 13 * zoomScale;
  const fitted = placeLabels(drillNodes, labelSize, 5 * zoomScale);
  // A node the person is pointing at, or searching for, is named even where no
  // room was found for it — otherwise the crowded places stay unreadable.
  const forced = drillNodes.filter((n) => n.key === active?.key || matchedKeys.has(n.key));
  const fittedKeys = new Set(fitted.map((f) => f.key));
  const shownLabels = [
    ...fitted,
    ...forced
      .filter((n) => !fittedKeys.has(n.key))
      .map((n) => ({ ...n, lx: n.x, ly: n.y - n.r - 5 * zoomScale, anchor: "middle" as const })),
  ];
  const labelledCount = fitted.length;

  // The feed, narrowed to whatever the map is showing. Country when drilled in,
  // and a single city once one of its dots is clicked.
  const allEvents = state.stats.events ?? [];
  const feedRows = (() => {
    if (!selected) return allEvents;
    const inCountry = allEvents.filter((e) => e.country === selected);
    if (!focused) return inCountry;
    // Match the dot's own folded name, so the two Hyderabad spellings that the
    // map now merges into one dot also trace as one city here.
    const want = foldForSearch(focused.label).replace(/[^a-z0-9]/g, "");
    return inCountry.filter((e) => {
      const name = e.city || e.region || "";
      return foldForSearch(name).replace(/[^a-z0-9]/g, "") === want;
    });
  })();

  /**
   * Places the readout over its dot, as a percentage of the stage, by mapping
   * the node's position through the current viewBox. Flips to the other side
   * near an edge so the card is never clipped.
   */
  const cardPosition = (node: MapNode): React.CSSProperties => {
    const [vx, vy, vw, vh] = viewBox.split(" ").map(Number);
    const left = ((node.x - vx) / vw) * 100;
    const top = ((node.y - vy) / vh) * 100;
    const flipDown = top < 18;
    return {
      left: `${Math.min(92, Math.max(8, left))}%`,
      top: `${flipDown ? top + 4 : top - 4}%`,
      transform: `translate(-50%, ${flipDown ? "0" : "-100%"})`,
    };
  };

  const visitorShapes = countries
    .map(({ code, count }) => ({ code, count, point: countryPoint(code) }))
    .filter((c): c is { code: string; count: number; point: readonly [number, number] } => c.point !== null);

  return (
    <div className="vmap">
      <div className="vmap__readouts">
        <div className="vmap__readout">
          <span className="vmap__readout-label">Total visits</span>
          <span className="vmap__readout-value">{total.toLocaleString()}</span>
        </div>
        <div className="vmap__readout">
          <span className="vmap__readout-label">Unique visitors</span>
          <span className="vmap__readout-value">{(state.stats.uniques ?? 0).toLocaleString()}</span>
        </div>
        <div className="vmap__readout">
          <span className="vmap__readout-label">Countries</span>
          <span className="vmap__readout-value">{countries.length.toLocaleString()}</span>
        </div>
        {/* Shown beside the visit counts, never added to them: the point is to
            see how much of the traffic is machines without that number
            quietly inflating "total visits". */}
        <div className="vmap__readout">
          <span className="vmap__readout-label">Bot probes</span>
          <span className="vmap__readout-value vmap__readout-value--muted">
            {(state.stats.probes?.total ?? 0).toLocaleString()}
            {total > 0 && state.stats.probes?.total ? (
              <span className="vmap__readout-note">
                {Math.round((state.stats.probes.total / (total + state.stats.probes.total)) * 100)}% of all requests
              </span>
            ) : null}
          </span>
        </div>
        <div className="vmap__readout">
          <span className="vmap__readout-label">{selected ? "Viewing" : "Top node"}</span>
          <span className="vmap__readout-value">
            {selected ? displayName(selected) : locations[0]?.city || locations[0]?.region || (top ? top.code : "——")}
          </span>
        </div>
        <div className="vmap__readout">
          <span className="vmap__readout-label">Last visit</span>
          <span className="vmap__readout-value vmap__readout-value--ok" aria-live="polite">
            <span className="vmap__blip" aria-hidden="true" />{" "}
            {state.stats.events?.[0] ? relativeAgo(state.stats.events[0].ts, state.fetchedAt.getTime()) : "——"}
          </span>
        </div>
      </div>

      {state.stats.trends ? <TrendChart days={state.stats.trends.days} /> : null}

      <div className="vmap__stage">
        <svg
          className="vmap__canvas"
          onPointerDown={(e) => {
            // A tap on empty map clears a readout that touch left pinned,
            // and releases whatever city the feed was filtered to.
            if (e.target === e.currentTarget) {
              setActive(null);
              setFocused(null);
            }
          }}
          viewBox={viewBox}
          role="img"
          aria-label={
            selected
              ? `Map of ${displayName(selected)} showing visits by state`
              : `World map showing live visitor connections from ${countries.length} countries`
          }
        >
          <defs>
            <radialGradient id="vmap-ocean" cx="0.5" cy="0.42" r="0.75">
              <stop offset="0" stopColor="#0e2036" />
              <stop offset="1" stopColor="#060d18" />
            </radialGradient>
            <linearGradient id="vmap-hot" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#155e4b" />
              <stop offset="1" stopColor="#1d4ed8" />
            </linearGradient>
            <radialGradient id="vmap-hub" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#b9ffe0" />
              <stop offset="1" stopColor="#28f2a0" stopOpacity="0" />
            </radialGradient>
            <filter id="vmap-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation={5 * zoomScale} result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Ocean: clicking it leaves the drill-down */}
          <rect
            x={-MAP_W}
            y={-MAP_H}
            width={MAP_W * 3}
            height={MAP_H * 3}
            fill="url(#vmap-ocean)"
            onClick={() => selectCountry(null)}
          />

          {/* Country landmasses */}
          <g className="vmap__countries">
            {WORLD_COUNTRIES.map(({ code, d }) => {
              const count = countByCode.get(code) ?? 0;
              const active = count > 0;
              const isSelected = code === selected;
              const intensity = active ? 0.25 + 0.55 * Math.sqrt(count / peak) : 0;
              return (
                <path
                  key={code}
                  d={d}
                  className={[
                    "vmap__country",
                    active ? "vmap__country--active" : "",
                    isSelected ? "vmap__country--selected" : "",
                    selected && !isSelected ? "vmap__country--dim" : "",
                  ].join(" ")}
                  style={active && !isSelected ? { fillOpacity: intensity } : undefined}
                  role={active ? "button" : undefined}
                  tabIndex={active ? 0 : undefined}
                  aria-label={active ? `Show states for ${displayName(code)} (${count} visits)` : undefined}
                  onClick={
                    active
                      ? (e) => {
                          e.stopPropagation();
                          selectCountry(code);
                        }
                      : undefined
                  }
                  onKeyDown={
                    active
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectCountry(code);
                          }
                        }
                      : undefined
                  }
                >
                  <title>
                    {active
                      ? `${displayName(code)}: ${count.toLocaleString()} visit${count === 1 ? "" : "s"} — click to view states`
                      : displayName(code)}
                  </title>
                </path>
              );
            })}
          </g>

          {/* World view: connection beams + country nodes */}
          {!selected ? (
            <>
              <g className="vmap__beams" aria-hidden="true">
                {visitorShapes.map(({ code, point }, i) => {
                  const d = arcPath(point, HUB);
                  return (
                    <g key={code}>
                      <path className="vmap__beam" d={d} pathLength={100} />
                      <circle
                        className="vmap__packet"
                        r={3.2}
                        style={{
                          offsetPath: `path("${d}")`,
                          animationDuration: `${3.2 + (i % 5) * 0.55}s`,
                          animationDelay: `${-(i * 1.1)}s`,
                        }}
                      />
                    </g>
                  );
                })}
              </g>

              <g className="vmap__hubnode" aria-hidden="true">
                <circle cx={HUB[0]} cy={HUB[1]} r={26} fill="url(#vmap-hub)" opacity={0.3} />
                <circle className="vmap__hub-ring" cx={HUB[0]} cy={HUB[1]} r={6} />
                <circle cx={HUB[0]} cy={HUB[1]} r={4} className="vmap__hub-core" />
              </g>

              <g aria-hidden="true">
                {visitorShapes.map(({ code, count, point }, i) => {
                  const r = 4 + Math.sqrt(count / peak) * 8;
                  return (
                    <g key={code} className="vmap__node vmap__node--static">
                      <circle className="vmap__ping" cx={point[0]} cy={point[1]} r={r} style={{ animationDelay: `${(i % 6) * 0.4}s` }} />
                      <circle className="vmap__node-core" cx={point[0]} cy={point[1]} r={r} filter="url(#vmap-glow)" />
                    </g>
                  );
                })}
              </g>
            </>
          ) : null}

          {/* Drill view: state pins, plus an aggregate marker for visits without a pinned state */}
          {drill && selected ? (
            <g>
              <g className="vmap__dots">
                {drillNodes.map((node, i) => {
                  const dim = Boolean(trimmedQuery) && !matchedKeys.has(node.key);
                  const lit =
                    active?.key === node.key ||
                    focused?.key === node.key ||
                    (Boolean(trimmedQuery) && matchedKeys.has(node.key));
                  return (
                    <g
                      key={node.key}
                      className={`vmap__node${dim ? " vmap__node--dim" : ""}${lit ? " vmap__node--lit" : ""}${
                        focused?.key === node.key ? " vmap__node--pinned" : ""
                      }`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${node.detail || node.label}: ${node.count.toLocaleString()} visit${node.count === 1 ? "" : "s"}`}
                      onPointerEnter={() => setActive(node)}
                      onPointerLeave={(e) => {
                        // Only a mouse leaving should dismiss the readout. On a
                        // touchscreen the pointer is released the moment the
                        // finger lifts, so clearing here made the name flash up
                        // and vanish inside the same tap. A tapped name stays
                        // until another dot, or the map itself, is tapped.
                        if (e.pointerType !== "mouse") return;
                        setActive((cur) => (cur?.key === node.key ? null : cur));
                      }}
                      onFocus={() => setActive(node)}
                      onBlur={() => setActive((cur) => (cur?.key === node.key ? null : cur))}
                      onClick={() => {
                        setActive(node);
                        setFocused((cur) => (cur?.key === node.key ? null : node));
                      }}
                    >
                      <circle
                        className="vmap__ping"
                        cx={node.x}
                        cy={node.y}
                        r={node.r}
                        style={{ animationDelay: `${(i % 6) * 0.4}s` }}
                      />
                      <circle className="vmap__node-core" cx={node.x} cy={node.y} r={node.r} filter="url(#vmap-glow)" />
                      {/* A finger needs a bigger target than a 5px dot. */}
                      <circle className="vmap__node-hit" cx={node.x} cy={node.y} r={Math.max(node.r, 11 * zoomScale)} />
                    </g>
                  );
                })}
              </g>

              {/* Only the labels that fit, plus whatever is being pointed at or searched for. */}
              <g className="vmap__labels" aria-hidden="true">
                {shownLabels.map((label) => (
                  <text
                    key={`label-${label.key}`}
                    className={`vmap__region-label${
                      active?.key === label.key || matchedKeys.has(label.key) ? " vmap__region-label--lit" : ""
                    }${trimmedQuery && !matchedKeys.has(label.key) ? " vmap__region-label--dim" : ""}`}
                    x={label.lx}
                    y={label.ly}
                    textAnchor={label.anchor}
                    style={{ fontSize: `${labelSize}px` }}
                  >
                    {label.label}
                  </text>
                ))}
              </g>
              {drill.points.length === 0 && drill.pinned.length === 0 && (drill.unpinnedCount > 0 || drill.unlocated > 0) ? (
                (() => {
                  const point = countryPoint(selected);
                  if (!point) return null;
                  const r = 9 * zoomScale;
                  return (
                    <g className="vmap__node">
                      <circle className="vmap__ping" cx={point[0]} cy={point[1]} r={r} />
                      <circle className="vmap__node-core" cx={point[0]} cy={point[1]} r={r} filter="url(#vmap-glow)" />
                      <title>{`${displayName(selected)}: ${drill.countryTotal.toLocaleString()} visits — see the state list below`}</title>
                    </g>
                  );
                })()
              ) : null}
            </g>
          ) : null}
        </svg>

        {selected ? (
          <button type="button" className="vmap__back" onClick={() => selectCountry(null)}>
            ◂ WORLD VIEW
          </button>
        ) : null}

        {selected && drillNodes.length > 0 ? (
          <div className="vmap__finder">
            <input
              className="vmap__finder-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a city…"
              aria-label={`Find a city in ${displayName(selected)}`}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
            <span className="vmap__finder-count" role="status">
              {trimmedQuery
                ? `${matchedKeys.size} of ${drillNodes.length}`
                : `${labelledCount} of ${drillNodes.length} named`}
            </span>
          </div>
        ) : null}

        {/* The readout, not an SVG <title>: a tooltip never opens under a finger. */}
        {selected && active ? (
          <div className="vmap__readout-card" role="status" style={cardPosition(active)}>
            <span className="vmap__readout-card-name">{active.detail || active.label}</span>
            <span className="vmap__readout-card-count">
              {active.count.toLocaleString()} visit{active.count === 1 ? "" : "s"}
            </span>
          </div>
        ) : null}
        {selected ? (
          <span className="vmap__stage-title">
            {displayName(selected).toUpperCase()} · {drill?.countryTotal.toLocaleString()} VISITS
          </span>
        ) : null}
        <span className="vmap__corner vmap__corner--tl" aria-hidden="true" />
        <span className="vmap__corner vmap__corner--tr" aria-hidden="true" />
        <span className="vmap__corner vmap__corner--bl" aria-hidden="true" />
        <span className="vmap__corner vmap__corner--br" aria-hidden="true" />
      </div>

      <div className="vmap__bottom">
        <div
          className="vmap__log"
          role="log"
          aria-label={
            focused
              ? `Recent visits from ${focused.detail}, most recent first`
              : selected
                ? `Recent visits from ${displayName(selected)}, most recent first`
                : "Recent visits, most recent first, times shown in your timezone"
          }
        >
          <p className="vmap__log-line vmap__log-line--dim">
            {`> ${clock} UTC ── uplink sync ok · ${total.toLocaleString()} visits total · times below are your local time`}
          </p>

          {selected ? (
            <p className="vmap__log-line vmap__log-line--filter">
              {`> trace ▸ ${(focused ? focused.detail : displayName(selected)).toUpperCase()} · ${feedRows.length} of ${allEvents.length} recorded`}
              {focused ? (
                <button type="button" className="vmap__log-clear" onClick={() => setFocused(null)}>
                  [ clear city ]
                </button>
              ) : null}
            </p>
          ) : null}

          {feedRows.slice(0, 14).map(({ ts, country, region, city, referrer, path, device }, i) => {
            // Inside a country its own name is noise; the state is what matters.
            // The state's name, so two rows of the same place do not read as
            // two different ones just because the edge renamed its code.
            const where = [city, region ? regionName(country, region) : ""]
              .filter(Boolean)
              .join(", ");
            const place = selected
              ? where || displayName(country)
              : `${where || displayName(country)} · ${country}`;
            const how = [
              path,
              referrer && referrer !== "direct" ? `via ${referrerLabel(referrer)}` : referrer ? "direct" : "",
              device,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <p key={`${ts}-${country}-${city}-${i}`} className="vmap__log-line">
                {`> ${localStamp(ts, state.fetchedAt.getTime())} ── inbound ▸ ${place}${how ? ` · ${how}` : ""} · ${relativeAgo(ts, state.fetchedAt.getTime())}`}
              </p>
            );
          })}

          {feedRows.length === 0 ? (
            <p className="vmap__log-line vmap__log-line--dim">
              {focused
                ? `> no arrivals from ${focused.detail} in the last ${allEvents.length} recorded visits`
                : selected
                  ? `> no arrivals from ${displayName(selected)} in the last ${allEvents.length} recorded visits`
                  : "> awaiting first inbound connection…"}
            </p>
          ) : null}

          {selected && !focused && drillNodes.length > 0 ? (
            <p className="vmap__log-line vmap__log-line--dim">{"> click a city on the map to trace it alone"}</p>
          ) : null}

          <p className="vmap__log-line" aria-hidden="true">
            {"> "}
            <span className="vmap__cursor" />
          </p>
        </div>

        {drill && selected ? (
          <ol className="vmap__rank" aria-label={`Visits by state in ${displayName(selected)}`}>
            {drill.regions.slice(0, 12).map(({ code, count, name, topCity }) => (
              <li key={code}>
                <span className="vmap__rank-code">{code}</span>
                <span className="vmap__rank-name">{name}{topCity ? ` · ${topCity}` : ""}</span>
                <span className="vmap__rank-bar" style={{ "--share": `${(count / regionPeak) * 100}%` } as React.CSSProperties} />
                <span className="vmap__rank-count">{count.toLocaleString()}</span>
              </li>
            ))}
            {drill.unlocated > 0 ? (
              <li>
                <span className="vmap__rank-code">··</span>
                <span className="vmap__rank-name">state not recorded</span>
                <span className="vmap__rank-bar" style={{ "--share": `${(drill.unlocated / regionPeak) * 100}%` } as React.CSSProperties} />
                <span className="vmap__rank-count">{drill.unlocated.toLocaleString()}</span>
              </li>
            ) : null}
            {drill.regions.length === 0 ? (
              <li className="vmap__rank-note">
                <span className="vmap__rank-name">
                  {drill.unlocated > 0
                    ? `these ${drill.unlocated.toLocaleString()} visit${drill.unlocated === 1 ? "" : "s"} arrived before state-level tracking was enabled — new visits will appear here with their state and city`
                    : "no visits recorded from this country since state-level tracking was enabled"}
                </span>
              </li>
            ) : null}
          </ol>
        ) : countries.length > 0 ? (
          <ol className="vmap__rank" aria-label="Visits by country">
            {countries.slice(0, 10).map(({ code, count }) => (
              <li key={code}>
                <span className="vmap__rank-code">{code}</span>
                <span className="vmap__rank-name">{displayName(code)}</span>
                <span className="vmap__rank-bar" style={{ "--share": `${(count / peak) * 100}%` } as React.CSSProperties} />
                <span className="vmap__rank-count">{count.toLocaleString()}</span>
              </li>
            ))}
          </ol>
        ) : null}

        {!selected && locations.length > 0 ? (
          <ol className="vmap__rank vmap__rank--cities" aria-label="Visits by city">
            {locations.slice(0, 10).map(({ country, region, city, count }) => {
              const label = [city, region].filter(Boolean).join(", ") || displayName(country);
              const key = `${country}|${region}|${city}`;
              const cityPeak = locations[0]?.count || 1;
              return (
                <li key={key}>
                  <span className="vmap__rank-code">{country}</span>
                  <span className="vmap__rank-name">{label}</span>
                  <span className="vmap__rank-bar" style={{ "--share": `${(count / cityPeak) * 100}%` } as React.CSSProperties} />
                  <span className="vmap__rank-count">{count.toLocaleString()}</span>
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>

      <div className="vmap__panels">
        <TallyPanel
          title="Where they came from"
          rows={state.stats.referrers ?? []}
          empty="No referrers recorded yet — this starts filling once visits arrive with source tracking."
          format={referrerLabel}
        />
        <TallyPanel
          title="Landing pages"
          rows={state.stats.paths ?? []}
          empty="No landing pages recorded yet."
          format={(label) => (label === "/" ? "/ (home)" : label)}
        />
        <TallyPanel
          title="Devices"
          rows={state.stats.devices ?? []}
          empty="No device data recorded yet."
          format={(label) => label.charAt(0).toUpperCase() + label.slice(1)}
        />
        <TallyPanel
          title="Link tags (?ref=)"
          rows={state.stats.campaigns ?? []}
          empty="No tagged links yet. Add ?ref=linkedin-post or ?ref=resume to links you share; shared articles use ?ref=share."
        />
        <TallyPanel
          title="Browsers"
          rows={state.stats.trends?.browsers ?? []}
          empty="No browser data yet — this fills from the next visit onwards."
        />
        <TallyPanel
          title="Operating systems"
          rows={state.stats.trends?.os ?? []}
          empty="No OS data yet — this fills from the next visit onwards."
        />
        <ReadershipPanel rows={state.stats.reading ?? []} />
        {state.stats.trends ? <VitalsPanel vitals={state.stats.trends.vitals} /> : null}
        {state.stats.probes ? (
          <ProbePanel probes={state.stats.probes} now={state.fetchedAt.getTime()} />
        ) : null}
      </div>

      <VisitTable
        events={allEvents}
        now={state.fetchedAt.getTime()}
        selected={selected}
        onPickCountry={selectCountry}
      />

      <FeedbackPanel />

      <p className="vmap-signout">
        <button
          type="button"
          onClick={() => {
            void fetch("/api/analytics-auth", { method: "DELETE" }).then(() => {
              window.location.href = "/";
            });
          }}
        >
          Sign out
        </button>
      </p>
    </div>
  );
}
