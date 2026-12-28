import { getPageContent, type SiteContentKey } from "@/lib/site-content";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Renders a static HTML page. `tokens` fills `{{NAME}}` placeholders at build time (values are
 * HTML-escaped), so pages like the home briefing card stay current without client JavaScript.
 */
export function StaticPage({ page, tokens }: { page: SiteContentKey; tokens?: Record<string, string> }) {
  let html = getPageContent(page);
  if (tokens) {
    for (const [name, value] of Object.entries(tokens)) {
      html = html.split(`{{${name}}}`).join(escapeHtml(value));
    }
  }
  return <main id="main-content" className="page-shell" dangerouslySetInnerHTML={{ __html: html }} />;
}
