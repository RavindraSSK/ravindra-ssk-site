import {
  getIssuePath,
  getMonthlyIssues,
  getMonthlyPath,
  getTechContentArticlesByDate,
  getWeeklyIssues,
  TECH_CONTENT,
  type SskAiIssue,
  type TechContentArticle,
} from "@/lib/ssk-ai";
import { getMonthlyNeighbours, type MonthlyArchiveEntry } from "@/lib/ssk-ai/monthly/archive";

export type ReadNext = { href: string; title: string; kicker?: string; meta?: string; line?: string };

const byDateAsc = <T extends { datePublished: string }>(items: readonly T[]) =>
  [...items].sort((a, b) => a.datePublished.localeCompare(b.datePublished));

const issueLink = (issue: SskAiIssue): ReadNext => {
  const monthly = issue.edition.kind === "monthly";
  return {
    href: monthly ? getMonthlyPath(issue) : getIssuePath(issue),
    title: issue.cardTitle,
    kicker: monthly ? "Monthly Review" : "Tech News",
    meta: issue.dateLabel,
  };
};

const articleLink = (article: TechContentArticle): ReadNext => ({
  href: `${TECH_CONTENT.path}/${article.slug}`,
  title: article.cardTitle,
  kicker: article.topic,
  meta: article.meta,
  line: article.line,
});

/** Previous / next edition of the same kind (weekly with weekly, monthly with monthly). */
export function getIssueNeighbours(issue: SskAiIssue) {
  const series = byDateAsc(issue.edition.kind === "monthly" ? getMonthlyIssues() : getWeeklyIssues());
  const position = series.findIndex((item) => item.slug === issue.slug);
  return {
    previous: position > 0 ? issueLink(series[position - 1]) : undefined,
    next: position > -1 && position < series.length - 1 ? issueLink(series[position + 1]) : undefined,
  };
}

/** Previous / next monthly review, by the month it covers ("2026-10"). */
export function getReviewNeighbours(month: string) {
  const link = (entry?: MonthlyArchiveEntry): ReadNext | undefined =>
    entry && { href: entry.path, title: entry.title, meta: entry.label };
  const { older, newer } = getMonthlyNeighbours(month);
  return { previous: link(older), next: link(newer) };
}

/** "Keep reading" after a news edition: the latest monthly recap plus two long-form guides. */
export function getKeepReadingForIssue(issue: SskAiIssue): ReadNext[] {
  const monthly = byDateAsc(getMonthlyIssues())
    .reverse()
    .find((item) => item.slug !== issue.slug);
  const articles = getTechContentArticlesByDate().slice(0, 2).map(articleLink);
  return [...(monthly && issue.edition.kind !== "monthly" ? [issueLink(monthly)] : []), ...articles].slice(0, 3);
}

/** Previous / next guide by publish date, plus related reading (same topic first, then newest). */
export function getArticleNeighbours(article: TechContentArticle) {
  const series = byDateAsc(getTechContentArticlesByDate());
  const position = series.findIndex((item) => item.slug === article.slug);
  return {
    previous: position > 0 ? articleLink(series[position - 1]) : undefined,
    next: position > -1 && position < series.length - 1 ? articleLink(series[position + 1]) : undefined,
  };
}

/** Every guide that is not next door already (same topic first, then newest), and the latest news. */
export function getKeepReadingForArticle(article: TechContentArticle): ReadNext[] {
  const neighbours = getArticleNeighbours(article);
  const taken = [neighbours.previous?.href, neighbours.next?.href];
  const others = getTechContentArticlesByDate().filter(
    (item) => item.slug !== article.slug && !taken.includes(`${TECH_CONTENT.path}/${item.slug}`),
  );
  const sameTopic = others.filter((item) => item.topic === article.topic);
  const rest = others.filter((item) => item.topic !== article.topic);
  const latestNews = getWeeklyIssues()[0];
  return [
    ...[...sameTopic, ...rest].map(articleLink),
    ...(latestNews ? [{ ...issueLink(latestNews), kicker: "Latest Tech News" }] : []),
  ];
}
