import type { Metadata } from "next";
import { existsSync } from "node:fs";
import path from "node:path";

import { personSchema } from "@/lib/content";
import { DEFAULT_SITE_URL } from "@/lib/site-url";

import { issueAugust08_2026 } from "./issue-2026-08-08";
import { issueAugust12_2026 } from "./issue-2026-08-12";
import { issueAugust22_2026 } from "./issue-2026-08-22";
import { issueAugust29_2026 } from "./issue-2026-08-29";
import { issueAugust2026Monthly } from "./issue-2026-08-31";
import { issueSeptember08_2026 } from "./issue-2026-09-08";
import { issueSeptember15_2026 } from "./issue-2026-09-15";
import { issueSeptember22_2026 } from "./issue-2026-09-22";
import { issueSeptember29_2026 } from "./issue-2026-09-29";
import { issueSeptember2026Monthly } from "./issue-2026-10-01";
import { issueOctober08_2026 } from "./issue-2026-10-08";
import { issueOctober15_2026 } from "./issue-2026-10-15";
import { issueOctober22_2026 } from "./issue-2026-10-22";
import { issueOctober29_2026 } from "./issue-2026-10-29";
import { issueOctober2026Monthly } from "./issue-2026-11-01";
import { issueNovember08_2026 } from "./issue-2026-11-08";
import { issueNovember15_2026 } from "./issue-2026-11-15";
import { issueNovember22_2026 } from "./issue-2026-11-22";
import { issueNovember29_2026 } from "./issue-2026-11-29";
import { issueDecember8_2026 } from "./issue-2026-12-08";
import { issueDecember15_2026 } from "./issue-2026-12-15";
import { issueDecember22_2026 } from "./issue-2026-12-22";
import { issueDecember28_2026 } from "./issue-2026-12-28";
import { buildMonthPlan } from "./schedule";
import { MONTHLY_PATH } from "./standalone-pages";
import type { SskAiIssue, SskAiPublication, SskAiSection } from "./types";

export type { SskAiIssue, SskAiPublication, SskAiStory, ProjectConcept, SskAiEdition } from "./types";
export { techContentArticles, getTechContentArticle, getTechContentArticlesByDate } from "./tech-content";
export type { TechContentArticle } from "./tech-content";

export const SSK_AI_HUB: SskAiPublication = {
  name: "SSK AI Hub",
  tagline: "What Changed in AI & What You Can Build",
  path: "/ssk-ai",
  seoTitle: "SSK AI Hub — AI News, Guides, Monthly Reviews & Tools",
  seoDescription:
    "SSK AI Hub is an independent AI publication with technical guides, research notes, weekly AI news, interactive monthly reviews, and practical AI tools.",
};

export const TECH_CONTENT: SskAiSection = {
  id: "tech-content",
  name: "Tech Content",
  path: "/ssk-ai/tech-content",
  tagline: "Learn • Build • Innovate",
  blurb:
    "Long-form work that stays useful after the news cycle moves on — career guides, technical tutorials, research notes, and field notes from applied machine learning.",
  seoTitle: "Tech Content — SSK AI Hub",
  seoDescription:
    "Career guides, technical tutorials, research articles, and machine learning field notes from SSK AI Hub — independent, long-form, and written to stay useful.",
};

export const TECH_NEWS: SskAiSection = {
  id: "tech-news",
  name: "Tech News",
  path: "/ssk-ai/tech-news",
  tagline: "The week in AI, published like a newspaper",
  blurb:
    "A dated edition rather than a rolling feed. Each week's developments are gathered while the week runs and published the morning after it closes. Month-end recaps live separately in Monthly Reviews.",
  seoTitle: "Tech News — Weekly AI Briefings from SSK AI Hub",
  seoDescription:
    "Weekly AI news editions from SSK AI Hub: what changed technically, why it matters, real-world applications, and what developers can build with it.",
};

export const SSK_AI_SECTIONS = [TECH_CONTENT, TECH_NEWS] as const;

/**
 * @deprecated The publication is "SSK AI Hub" now; kept as an alias so nothing that
 * still imports the old name silently resolves to undefined.
 */
export const SSK_AI = SSK_AI_HUB;

const ISSUES: readonly SskAiIssue[] = [
  issueAugust08_2026,
  issueAugust12_2026,
  issueAugust22_2026,
  issueAugust29_2026,
  issueAugust2026Monthly,
  issueSeptember08_2026,
  issueSeptember15_2026,
  issueSeptember22_2026,
  issueSeptember29_2026,
  issueSeptember2026Monthly,
  issueOctober08_2026,
  issueOctober15_2026,
  issueOctober22_2026,
  issueOctober29_2026,
  issueOctober2026Monthly,
  issueNovember08_2026,
  issueNovember15_2026,
  issueNovember22_2026,
  issueNovember29_2026,
  issueDecember8_2026,
  issueDecember15_2026,
  issueDecember22_2026,
  issueDecember28_2026,
];

export function getAllIssues(): readonly SskAiIssue[] {
  return [...ISSUES].sort((a, b) => b.datePublished.localeCompare(a.datePublished));
}

export function getLatestIssue(): SskAiIssue {
  return getAllIssues()[0];
}

export function getIssueBySlug(slug: string): SskAiIssue | undefined {
  return ISSUES.find((issue) => issue.slug === slug);
}

/** "2026-08" — the month a monthly review covers, used as its URL segment. */
export function getMonthKey(issue: Pick<SskAiIssue, "edition">) {
  return issue.edition.periodEnd.slice(0, 7);
}

/** Canonical URL of a monthly review: /ssk-ai/monthly/YYYY-MM. */
export function getMonthlyPath(issue: Pick<SskAiIssue, "edition">) {
  return `${MONTHLY_PATH}/${getMonthKey(issue)}`;
}

/** Where a monthly review lived before it moved to Monthly Reviews (now a 308). */
export function getLegacyTechNewsPath(issue: Pick<SskAiIssue, "slug">) {
  return `${TECH_NEWS.path}/${issue.slug}`;
}

/**
 * Canonical path of any edition: weekly editions stay on Tech News, monthly reviews
 * live under Monthly Reviews.
 */
export function getIssuePath(issue: Pick<SskAiIssue, "slug" | "edition">) {
  return issue.edition.kind === "monthly" ? getMonthlyPath(issue) : getLegacyTechNewsPath(issue);
}

/** A monthly review by its YYYY-MM segment. */
export function getMonthlyIssueByMonth(month: string): SskAiIssue | undefined {
  return ISSUES.find((issue) => issue.edition.kind === "monthly" && getMonthKey(issue) === month);
}

/**
 * Rewrites an internal link that still points at a monthly review's old Tech News URL
 * to its canonical Monthly Reviews URL, keeping any #anchor. Historical edition data is
 * left untouched; links are corrected where they render.
 */
export function canonicalizeInternalHref(href: string): string {
  const [pathPart, hash] = href.split("#");
  const moved = ISSUES.find(
    (issue) => issue.edition.kind === "monthly" && getLegacyTechNewsPath(issue) === pathPart,
  );
  if (!moved) return href;
  return hash ? `${getMonthlyPath(moved)}#${hash}` : getMonthlyPath(moved);
}

/**
 * The publishing calendar for the month the newest edition covers, with each window
 * marked published or scheduled. Derived from the archive rather than from the current
 * date, so the desk view is deterministic across builds.
 */
export function getCurrentMonthPlan() {
  // Tech News is the weekly desk: the plan is laid out from weekly editions only, and
  // the month-recap window is dropped (monthly reviews have their own archive).
  const weekly = getWeeklyIssues();
  const latest = weekly[0] ?? getLatestIssue();
  const [year, month] = latest.edition.periodEnd.split("-").map(Number);
  return {
    year,
    month,
    windows: buildMonthPlan(year, month, weekly).filter((window) => window.kind === "weekly"),
  };
}

export function getIssuesByKind(kind: SskAiIssue["edition"]["kind"]) {
  return getAllIssues().filter((issue) => issue.edition.kind === kind);
}

/** Every weekly edition, newest first — everything the Tech News desk lists. */
export function getWeeklyIssues() {
  return getIssuesByKind("weekly");
}

/** Every monthly review that is an `SskAiIssue` (Aug–Oct 2026), newest first. */
export function getMonthlyIssues() {
  return getIssuesByKind("monthly");
}

export function isEditorialImageAvailable(src: string) {
  const relative = src.replace(/^\//, "");
  return existsSync(path.join(process.cwd(), "public", relative));
}

const SHARE_SIZE = { width: 1200, height: 630 };

function shareImage(url: string, alt: string) {
  return { url, width: SHARE_SIZE.width, height: SHARE_SIZE.height, alt };
}

function collectionMetadata(entry: {
  path: string;
  seoTitle: string;
  seoDescription: string;
  imageUrl: string;
  imageAlt: string;
}): Metadata {
  const image = shareImage(entry.imageUrl, entry.imageAlt);

  return {
    title: { absolute: entry.seoTitle },
    description: entry.seoDescription,
    alternates: { canonical: entry.path },
    openGraph: {
      type: "website",
      title: entry.seoTitle,
      description: entry.seoDescription,
      url: entry.path,
      siteName: "Ravindra SSK",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.seoTitle,
      description: entry.seoDescription,
      images: [image],
    },
  };
}

export function buildSskAiLandingMetadata(): Metadata {
  return collectionMetadata({
    path: SSK_AI_HUB.path,
    seoTitle: SSK_AI_HUB.seoTitle,
    seoDescription: SSK_AI_HUB.seoDescription,
    imageUrl: `${SSK_AI_HUB.path}/opengraph-image`,
    imageAlt: `${SSK_AI_HUB.name} — ${SSK_AI_HUB.tagline}`,
  });
}

export function buildSectionMetadata(section: SskAiSection): Metadata {
  return collectionMetadata({
    path: section.path,
    seoTitle: section.seoTitle,
    seoDescription: section.seoDescription,
    // Both sections share the hub's share card; neither has artwork of its own yet.
    imageUrl: `${SSK_AI_HUB.path}/opengraph-image`,
    imageAlt: `${SSK_AI_HUB.name} — ${section.name}`,
  });
}

export function buildSskAiIssueMetadata(issue: SskAiIssue): Metadata {
  const canonical = getIssuePath(issue);
  const canonicalUrl = `${DEFAULT_SITE_URL}${canonical}`;
  const newsArticle = issue.schemaType === "NewsArticle";
  // NewsArticle editions point crawlers at the supplied cover share card. Other
  // editions keep the OG route, which serves that card when one exists and a
  // generated text card otherwise.
  const image =
    newsArticle && issue.socialImage
      ? {
          url: issue.socialImage.src,
          width: issue.socialImage.width,
          height: issue.socialImage.height,
          alt: issue.socialImage.alt,
        }
      : shareImage(`${canonical}/opengraph-image`, issue.socialImage?.alt ?? issue.cardTitle);

  return {
    title: { absolute: issue.seoTitle },
    description: issue.seoDescription,
    alternates: { canonical: newsArticle ? canonicalUrl : canonical },
    ...(newsArticle ? { robots: { index: true, follow: true } } : {}),
    openGraph: {
      type: "article",
      title: issue.seoTitle,
      description: issue.seoDescription,
      url: newsArticle ? canonicalUrl : canonical,
      siteName: "Ravindra SSK",
      publishedTime: issue.datePublished,
      ...(issue.dateModified ? { modifiedTime: issue.dateModified } : {}),
      authors: ["Ravindra SSK"],
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: issue.seoTitle,
      description: issue.seoDescription,
      images: [image],
    },
  };
}

export function buildSskAiLandingJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: SSK_AI_HUB.name,
    description: SSK_AI_HUB.seoDescription,
    url: `${DEFAULT_SITE_URL}${SSK_AI_HUB.path}`,
    isPartOf: { "@id": `${DEFAULT_SITE_URL}/#website` },
    about: SSK_AI_HUB.tagline,
    hasPart: [
      ...SSK_AI_SECTIONS.map((section) => ({
        "@type": "CollectionPage",
        name: `${SSK_AI_HUB.name} — ${section.name}`,
        description: section.seoDescription,
        url: `${DEFAULT_SITE_URL}${section.path}`,
      })),
      { "@type": "CollectionPage", name: "SSK AI Hub — Monthly Reviews", url: `${DEFAULT_SITE_URL}/ssk-ai/monthly` },
      { "@type": "CollectionPage", name: "SSK AI Hub — Tools", url: `${DEFAULT_SITE_URL}/ssk-ai/tools` },
    ],
  };
}

export function buildTechNewsJsonLd() {
  const weekly = getWeeklyIssues();
  const latest = weekly[0];
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${SSK_AI_HUB.name} — ${TECH_NEWS.name}`,
    description: TECH_NEWS.seoDescription,
    url: `${DEFAULT_SITE_URL}${TECH_NEWS.path}`,
    isPartOf: { "@id": `${DEFAULT_SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: weekly.map((issue, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${DEFAULT_SITE_URL}${getIssuePath(issue)}`,
        name: issue.cardTitle,
      })),
    },
    hasPart: {
      "@type": "Article",
      headline: latest.title,
      url: `${DEFAULT_SITE_URL}${getIssuePath(latest)}`,
      datePublished: latest.datePublished,
    },
  };
}

export function buildTechContentJsonLd(articles: readonly { slug: string; title: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${SSK_AI_HUB.name} — ${TECH_CONTENT.name}`,
    description: TECH_CONTENT.seoDescription,
    url: `${DEFAULT_SITE_URL}${TECH_CONTENT.path}`,
    isPartOf: { "@id": `${DEFAULT_SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${DEFAULT_SITE_URL}${TECH_CONTENT.path}/${article.slug}`,
        name: article.title,
      })),
    },
  };
}

export function buildTechContentArticleJsonLd(article: {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
}) {
  const url = `${DEFAULT_SITE_URL}${TECH_CONTENT.path}/${article.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    datePublished: article.datePublished,
    author: { "@id": `${DEFAULT_SITE_URL}/#person` },
    mainEntityOfPage: url,
    url,
    isPartOf: {
      "@type": "CreativeWorkSeries",
      name: `${SSK_AI_HUB.name} — ${TECH_CONTENT.name}`,
      url: `${DEFAULT_SITE_URL}${TECH_CONTENT.path}`,
    },
  };
}

/** The series an edition belongs to: Tech News for weeklies, Monthly Reviews for recaps. */
function issueSeries(issue: SskAiIssue) {
  return issue.edition.kind === "monthly"
    ? { "@type": "CreativeWorkSeries", name: `${SSK_AI_HUB.name} — Monthly Reviews`, url: `${DEFAULT_SITE_URL}${MONTHLY_PATH}` }
    : { "@type": "CreativeWorkSeries", name: `${SSK_AI_HUB.name} — ${TECH_NEWS.name}`, url: `${DEFAULT_SITE_URL}${TECH_NEWS.path}` };
}

function buildSskAiNewsArticleJsonLd(issue: SskAiIssue) {
  const url = `${DEFAULT_SITE_URL}${getIssuePath(issue)}`;
  const cover = issue.hero;
  const image = cover
    ? {
        "@type": "ImageObject" as const,
        url: `${DEFAULT_SITE_URL}${cover.src}`,
        width: cover.width,
        height: cover.height,
        caption: cover.caption,
      }
    : issue.socialImage
      ? `${DEFAULT_SITE_URL}${issue.socialImage.src}`
      : `${url}/opengraph-image`;

  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: issue.heading ?? issue.title,
    alternativeHeadline: issue.cardTitle,
    description: issue.seoDescription,
    datePublished: issue.datePublished,
    ...(issue.dateModified ? { dateModified: issue.dateModified } : {}),
    author: {
      "@type": "Person",
      "@id": personSchema["@id"],
      name: personSchema.name,
      alternateName: personSchema.alternateName,
      url: personSchema.url,
    },
    publisher: {
      "@type": "Organization",
      name: SSK_AI_HUB.name,
      url: `${DEFAULT_SITE_URL}${SSK_AI_HUB.path}`,
      logo: {
        "@type": "ImageObject",
        url: `${DEFAULT_SITE_URL}/branding/logo-light.png`,
        width: 512,
        height: 512,
      },
    },
    image,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    inLanguage: "en-US",
    isPartOf: issueSeries(issue),
  };
}

export function buildSskAiArticleJsonLd(issue: SskAiIssue) {
  if (issue.schemaType === "NewsArticle") {
    return buildSskAiNewsArticleJsonLd(issue);
  }

  const url = `${DEFAULT_SITE_URL}${getIssuePath(issue)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: issue.title,
    alternativeHeadline: issue.cardTitle,
    description: issue.seoDescription,
    datePublished: issue.datePublished,
    ...(issue.dateModified ? { dateModified: issue.dateModified } : {}),
    author: { "@id": `${DEFAULT_SITE_URL}/#person` },
    mainEntityOfPage: url,
    url,
    isPartOf: issueSeries(issue),
    image: issue.socialImage
      ? `${DEFAULT_SITE_URL}${issue.socialImage.src}`
      : `${url}/opengraph-image`,
  };
}
