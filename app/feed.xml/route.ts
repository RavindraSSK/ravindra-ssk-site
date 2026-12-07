import {
  getAllIssues,
  getIssuePath,
  getMonthlyPath,
  getTechContentArticlesByDate,
  SSK_AI_HUB,
  TECH_CONTENT,
} from "@/lib/ssk-ai";
import { DEFAULT_SITE_URL } from "@/lib/site-url";

export const dynamic = "force-static";

const xml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Strip the light inline markup used in edition copy (e.g. **bold**, [text](url)). */
const plain = (value: string) =>
  value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "")
    .trim();

type FeedItem = { title: string; url: string; description: string; date: string; category: string };

/** RSS 2.0 feed of every SSK AI edition and long-form guide, newest first. */
export function GET() {
  const items: FeedItem[] = [
    ...getAllIssues().map((issue) => ({
      title: issue.title,
      url: `${DEFAULT_SITE_URL}${issue.edition.kind === "monthly" ? getMonthlyPath(issue) : getIssuePath(issue)}`,
      description: plain(issue.theme),
      date: issue.datePublished,
      category: issue.edition.kind === "monthly" ? "Monthly Review" : "Tech News",
    })),
    ...getTechContentArticlesByDate().map((article) => ({
      title: article.title,
      url: `${DEFAULT_SITE_URL}${TECH_CONTENT.path}/${article.slug}`,
      description: article.description,
      date: article.datePublished,
      category: "Tech Content",
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`${SSK_AI_HUB.name} — Ravindra SSK`)}</title>
    <link>${DEFAULT_SITE_URL}${SSK_AI_HUB.path}</link>
    <atom:link href="${DEFAULT_SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${xml(SSK_AI_HUB.seoDescription)}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date(items[0]?.date ?? Date.now()).toUTCString()}</lastBuildDate>
${items
  .map(
    (item) => `    <item>
      <title>${xml(item.title)}</title>
      <link>${item.url}</link>
      <guid isPermaLink="true">${item.url}</guid>
      <pubDate>${new Date(item.date).toUTCString()}</pubDate>
      <category>${xml(item.category)}</category>
      <description>${xml(item.description)}</description>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
