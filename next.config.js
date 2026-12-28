/**
 * SSK AI Hub absorbed the publication that used to sit under /explore, so every URL it
 * previously owned is redirected permanently rather than dropped:
 *
 *   /explore/blog                      -> /ssk-ai/tech-content
 *   /explore/<tech article>            -> /ssk-ai/tech-content/<tech article>
 *   /ssk-ai/<edition>                  -> /ssk-ai/tech-news/<edition>
 *   /ssk-ai/tech-news/<monthly review> -> /ssk-ai/monthly/<YYYY-MM>
 *
 * The article list is duplicated here as plain strings on purpose: next.config.js is
 * CommonJS and loads before the TypeScript path aliases exist, so it cannot import
 * lib/ssk-ai/tech-content.ts. A test in the build (`npm run lint` + the type checker)
 * will not catch drift, so add the slug in both places when a new article moves.
 */
const MIGRATED_TECH_CONTENT = [
  "us-ai-job-market-guide",
  "web-scraping-python",
  "spatial-context-geoai",
  "grad-cam-flood-detection",
  "civil-engineering-to-geoai",
];

const MIGRATED_EDITIONS = ["ai-technology-updates-august-12-2026"];

/**
 * Monthly reviews moved from Tech News (weekly editions only) to Monthly Reviews.
 * Exact slugs only, so no weekly edition URL can be caught. Mirrors the monthly
 * `SskAiIssue` records in lib/ssk-ai (slug -> edition.periodEnd YYYY-MM).
 */
const MIGRATED_MONTHLY_REVIEWS = [
  ["ai-august-2026-month-in-review", "2026-08"],
  ["ai-september-2026-month-in-review", "2026-09"],
  ["ai-october-2026-month-in-review", "2026-10"],
];

/**
 * sskaihub.ravindrassk.com is a short brand link into the hub, not a second site:
 *
 *   /                      -> ravindrassk.com/ssk-ai
 *   /<hub section>/...     -> ravindrassk.com/ssk-ai/<hub section>/...
 *   anything else          -> the same path on ravindrassk.com
 *
 * Temporary (307) on purpose: browsers cache permanent redirects, which would get in
 * the way if the hub is ever hosted on this subdomain. These rules must stay first in
 * redirects() so they win over the path-only rules below.
 */
const MAIN_SITE = "https://ravindrassk.com";
const HUB_HOST = [{ type: "host", value: "sskaihub.ravindrassk.com" }];
const HUB_REDIRECTS = [
  { source: "/", destination: `${MAIN_SITE}/ssk-ai` },
  {
    source: "/:section(tech-content|tech-news|monthly|tools)/:path*",
    destination: `${MAIN_SITE}/ssk-ai/:section/:path*`,
  },
  { source: "/:path*", destination: `${MAIN_SITE}/:path*` },
].map((rule) => ({ ...rule, has: HUB_HOST, permanent: false }));

/** @type {import("next").NextConfig} */
const nextConfig = {
  outputFileTracingExcludes: { "**/*": ["public/videos/**", "public/images/handball/**", "public/reports/**", "linkedin/**", "design/**"] },
  async redirects() {
    return [
      ...HUB_REDIRECTS,
      { source: "/explore/blog", destination: "/ssk-ai/tech-content", permanent: true },
      ...MIGRATED_TECH_CONTENT.map((slug) => ({
        source: `/explore/${slug}`,
        destination: `/ssk-ai/tech-content/${slug}`,
        permanent: true,
      })),
      ...MIGRATED_EDITIONS.map((slug) => ({
        source: `/ssk-ai/${slug}`,
        destination: `/ssk-ai/tech-news/${slug}`,
        permanent: true,
      })),
      ...MIGRATED_MONTHLY_REVIEWS.flatMap(([slug, month]) => [
        { source: `/ssk-ai/tech-news/${slug}`, destination: `/ssk-ai/monthly/${month}`, permanent: true },
        {
          source: `/ssk-ai/tech-news/${slug}/opengraph-image`,
          destination: `/ssk-ai/monthly/${month}/opengraph-image`,
          permanent: true,
        },
      ]),
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
