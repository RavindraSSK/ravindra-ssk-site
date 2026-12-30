import { CHECKED } from "@/lib/ssk-ai/finder/data";
import type { MetadataRoute } from "next";

import { exploreArticles, exploreCategories, staticPageDates } from "@/lib/content";
import {
  getAllIssues,
  getIssuePath,
  getLatestIssue,
  getTechContentArticlesByDate,
  SSK_AI_HUB,
  TECH_CONTENT,
  TECH_NEWS,
} from "@/lib/ssk-ai";
import { BROADCAST_PATH, episodePath, getBroadcastEpisodes } from "@/lib/ssk-ai/broadcast/episodes";
import { DEFAULT_SITE_URL } from "@/lib/site-url";

function toDate(iso: string) {
  return new Date(`${iso}T12:00:00.000Z`);
}

/** An edition's last substantive change: its revision time when it has one, else its publish date. */
function issueModified(issue: { datePublished: string; dateModified?: string }) {
  return issue.dateModified ? new Date(issue.dateModified) : toDate(issue.datePublished);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = DEFAULT_SITE_URL;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/ssk-ai/monthly`, lastModified: toDate("2026-12-01"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/ssk-ai/monthly/2026-11`, lastModified: toDate("2026-12-01"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${siteUrl}/ssk-ai/tools`, lastModified: toDate("2026-12-01"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/ssk-ai/tools/ai-model-finder`, lastModified: toDate(CHECKED), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/`, lastModified: toDate(staticPageDates.home), changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/about`, lastModified: toDate(staticPageDates.about), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/privacy`, lastModified: new Date("2026-12-07"), changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/portfolio`, lastModified: toDate(staticPageDates.portfolio), changeFrequency: "monthly", priority: 0.8 },
    {
      url: `${siteUrl}/portfolio/ssks-home-designs`,
      lastModified: toDate(staticPageDates["ssks-home-designs"]),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/portfolio/uqroute`,
      lastModified: toDate(staticPageDates.uqroute),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${siteUrl}/explore`, lastModified: toDate(staticPageDates.explore), changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteUrl}/contact`, lastModified: toDate(staticPageDates.contact), changeFrequency: "yearly", priority: 0.5 },
    { url: `${siteUrl}${SSK_AI_HUB.path}`, lastModified: issueModified(getLatestIssue()), changeFrequency: "weekly", priority: 0.8 },
    {
      url: `${siteUrl}${TECH_NEWS.path}`,
      lastModified: issueModified(getLatestIssue()),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}${TECH_CONTENT.path}`,
      lastModified: toDate(getTechContentArticlesByDate()[0].datePublished),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = exploreCategories.map((category) => ({
    url: `${siteUrl}/explore/${category.slug}`,
    lastModified: toDate(staticPageDates[category.slug as keyof typeof staticPageDates] ?? staticPageDates.explore),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const articleRoutes: MetadataRoute.Sitemap = exploreArticles.map((article) => ({
    url: `${siteUrl}/explore/${article.slug}`,
    lastModified: toDate(article.datePublished),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const techContentRoutes: MetadataRoute.Sitemap = getTechContentArticlesByDate().map((article) => ({
    url: `${siteUrl}${TECH_CONTENT.path}/${article.slug}`,
    lastModified: toDate(article.datePublished),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // Canonical URLs only: weekly editions under Tech News, monthly reviews under
  // /ssk-ai/monthly/YYYY-MM. Old monthly Tech News URLs are redirects and stay out.
  const sskAiIssueRoutes: MetadataRoute.Sitemap = getAllIssues().map((issue) => ({
    url: `${siteUrl}${getIssuePath(issue)}`,
    lastModified: issueModified(issue),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const editions = getBroadcastEpisodes();
  const broadcastRoutes: MetadataRoute.Sitemap = editions.length ? [
    { url: `${siteUrl}${BROADCAST_PATH}`, lastModified: new Date(editions[0].modifiedAt ?? editions[0].publishedAt), changeFrequency: "weekly", priority: 0.8 },
    ...editions.map((e) => ({ url: `${siteUrl}${episodePath(e.slug)}`, lastModified: new Date(e.modifiedAt ?? e.publishedAt), changeFrequency: "monthly" as const, priority: 0.7 })),
  ] : [];
  const all = [...broadcastRoutes, ...staticRoutes, ...categoryRoutes, ...articleRoutes, ...techContentRoutes, ...sskAiIssueRoutes];
  const seen = new Set<string>();
  return all.filter((entry) => (seen.has(entry.url) ? false : (seen.add(entry.url), true)));
}
