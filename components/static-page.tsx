import type { ReactNode } from "react";

import { getPageContent, type SiteContentKey } from "@/lib/site-content";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Renders a static HTML page. `tokens` fills `{{NAME}}` placeholders at build time (values are
 * HTML-escaped), so pages like the home briefing card stay current without client JavaScript.
 * `after` renders React content inside the same <main>, below the static body (used for the
 * share bar and continue-reading block on Tech Content articles).
 */
export function StaticPage({
  page,
  tokens,
  after,
}: {
  page: SiteContentKey;
  tokens?: Record<string, string>;
  after?: ReactNode;
}) {
  let html = getPageContent(page);
  if (tokens) {
    for (const [name, value] of Object.entries(tokens)) {
      html = html.split(`{{${name}}}`).join(escapeHtml(value));
    }
  }
  if (!after) {
    return <main id="main-content" className="page-shell" dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return (
    <main id="main-content" className="page-shell">
      <div className="static-page__body" dangerouslySetInnerHTML={{ __html: html }} />
      {after}
    </main>
  );
}
