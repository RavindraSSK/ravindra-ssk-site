export const DEFAULT_SITE_URL = "https://ravindrassk.com";

/**
 * Short brand address for the hub, used in links people share. next.config.js redirects it
 * to /ssk-ai on the main site. Do not use it for navigation, canonical URLs, the sitemap,
 * the feed or structured data: those must point at the real page.
 */
export const HUB_SHARE_URL = "https://sskaihub.ravindrassk.com";

/** Shareable address for a site path: hub pages get the short hub address. */
export function getShareUrl(path: string) {
  return /^\/ssk-ai(\/|$)/.test(path)
    ? `${HUB_SHARE_URL}${path.slice("/ssk-ai".length)}`
    : `${DEFAULT_SITE_URL}${path}`;
}

/** Deprecated hosts — redirected to the canonical domain by middleware. */
export const LEGACY_HOSTS = [
  "www.ravindrassk.com",
  "ravindra-ssk.vercel.app",
  "ravindra-ssk-site.vercel.app",
] as const;

export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) {
    return DEFAULT_SITE_URL;
  }

  return configured.replace(/\/$/, "");
}

export function getSiteHostname() {
  return new URL(getSiteUrl()).hostname;
}

export function getSiteHostnameLabel() {
  return getSiteHostname().replace(/^www\./, "");
}
