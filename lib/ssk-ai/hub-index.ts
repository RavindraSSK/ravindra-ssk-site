/**
 * Every story, brief, monthly development, edition, article and tool the hub has
 * published, as one flat list for search and filters. Built from the edition data at
 * build time: nothing here is written by hand except the section names.
 *
 * Server only. The browser gets it as JSON from /ssk-ai/search-index.json, on demand.
 */
import { bodyWords, type HubEntry, type HubFacet, type HubFacets } from "@/lib/hub-search";
import { getPageContent, type SiteContentKey } from "@/lib/site-content";
import {
  canonicalizeInternalHref,
  getAllIssues,
  getIssuePath,
  getTechContentArticlesByDate,
  TECH_CONTENT,
  type SskAiIssue,
} from "@/lib/ssk-ai";
import { developmentAnchor } from "./anchors";
import { HUB_SECTIONS } from "./hub-sections";
import { getMonthlyArchive } from "./monthly/archive";
import { beyondModels, novemberStories } from "./monthly/november-2026";
import { FINDER_PATH, NOVEMBER_PATH } from "./standalone-pages";
import { COMPANIES, tagCompanies, tagTopics, TOPICS } from "./topics";

const SUMMARY_LENGTH = 190;

/** Edition copy without its inline markup: links keep their label, `**bold**` its words. */
function plain(text: string) {
  return text
    // A link standing on its own after a sentence is a source citation, not part of the text.
    .replace(/([.!?]["”]?)\s*(?:\[[^\]]+\]\([^)\s]+\)[.;,]?\s*)+/g, "$1 ")
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/(^|[\s(])\*(\S.*?)\*/g, "$1$2")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Fields that are not text a reader sees. */
const NOT_PROSE = new Set(["id", "href", "src", "alt", "description", "kind", "icon", "color", "diagram", "storyId", "date", "isoDate", "additionalDates"]);

/** All the text inside a story, brief or development, whatever fields it uses. */
function proseIn(value: unknown): string {
  if (typeof value === "string") return plain(value);
  if (Array.isArray(value)) return value.map(proseIn).join(" ");
  if (value === null || typeof value !== "object") return "";
  return Object.entries(value)
    .filter(([key]) => !NOT_PROSE.has(key))
    .map(([, inner]) => proseIn(inner))
    .join(" ");
}

/** An article's own text, without markup, contents list or links to other articles (all in <nav>). */
function articleText(slug: string) {
  return getPageContent(slug as SiteContentKey)
    .replace(/<(script|style|svg|nav)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#?\w+;/g, " ");
}

/** Adds the words of the full text that nothing else in the entry holds. */
const withBody = (entry: HubEntry, text: string): HubEntry => ({
  ...entry,
  body: bodyWords(text, `${entry.title} ${entry.summary} ${entry.keywords}`),
});

/** Some editions open a story with a bold "Company · Date · Type." line, which the row already shows. */
const LEAD_IN = /^\*\*[^*]*[·|][^*]*\*\*\s*/;

function clip(text: string, length = SUMMARY_LENGTH) {
  if (text.length <= length) return text;
  const cut = text.slice(0, length);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
}

const A_DATE = /^(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d/;
const NOT_A_NAME = /^(?:The|This|These|Those|That|It|Its|In|On|At|For|From|As|A|An|And|But|By|If|When|While|With|What|Notably|Measure)\s+/;

/** Product names and versions from the rest of a story ("Claude Opus 5.6"), so one mentioned only in the body is findable. */
function namesIn(text: string, limit = 260) {
  const found = plain(text).match(/\b[A-Z](?:[\w-]|\.(?=\d))*(?: (?:[A-Z](?:[\w-]|\.(?=\d))*|\d+(?:\.\d+)*[A-Z]?))*/g) ?? [];
  const names = new Set<string>();
  let length = 0;
  for (const raw of found) {
    const name = raw.replace(NOT_A_NAME, "");
    // One plain capitalised word is usually just the start of a sentence.
    if (!/[ \d]|[a-z][A-Z]|^[A-Z]{2,}/.test(name) || A_DATE.test(name) || names.has(name) || length + name.length > limit) continue;
    names.add(name);
    length += name.length;
  }
  return [...names].join(", ");
}

const MONTHS = "January February March April May June July August September October November December".split(" ");

function dayLabel(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1].slice(0, 3)} ${day}, ${year}`;
}

function monthLabel(iso: string) {
  const [year, month] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${year}`;
}

/** Older briefs carry only "September 28"; the year is their edition's. */
function briefDate(brief: { date: string; isoDate?: string }, issue: SskAiIssue) {
  if (brief.isoDate) return brief.isoDate;
  const match = brief.date.match(/^([A-Z][a-z]+) (\d{1,2})/);
  const month = match ? MONTHS.indexOf(match[1]) + 1 : 0;
  if (!match || !month) return issue.edition.periodEnd;
  return `${issue.edition.periodEnd.slice(0, 4)}-${String(month).padStart(2, "0")}-${match[2].padStart(2, "0")}`;
}

/** The key TOPIC_OVERRIDES and COMPANY_OVERRIDES use. */
const entryKey = (date: string, anchor: string) => `${date}/${anchor}`;

function weeklyEntries(issue: SskAiIssue): HubEntry[] {
  const path = getIssuePath(issue);
  const edition = `Weekly No. ${issue.edition.number}`;

  const stories = (issue.stories ?? []).map((story): HubEntry => {
    const [first, ...rest] = story.whatHappened;
    const leadIn = first.match(LEAD_IN)?.[0] ?? "";
    const text = plain(first.replace(LEAD_IN, ""));
    const key = entryKey(story.date, story.id);
    const input = { headline: `${story.headline} ${story.posterHeadline}`, type: story.type, summary: `${plain(leadIn)} ${text}` };
    return withBody({
      title: story.headline,
      href: `${path}#${story.id}`,
      section: "tech-news",
      date: story.date,
      dateLabel: dayLabel(story.date),
      edition,
      summary: clip(text),
      topics: tagTopics(key, input),
      companies: tagCompanies(key, input),
      keywords: [story.type, story.posterHeadline === story.headline ? "" : story.posterHeadline, story.audienceTags.join(" "), namesIn([leadIn, first, ...rest].join(" "))].join(" "),
    }, proseIn(story));
  });

  const briefs = (issue.briefs?.items ?? []).map((brief): HubEntry => {
    const date = briefDate(brief, issue);
    const key = entryKey(date, brief.id);
    const text = plain(brief.body[0]);
    const input = { headline: brief.title, type: "", summary: text };
    return withBody({
      title: brief.title,
      href: `${path}#${brief.id}`,
      section: "tech-news",
      date,
      dateLabel: dayLabel(date),
      edition: `${edition}, brief`,
      summary: clip(text),
      topics: tagTopics(key, input),
      companies: tagCompanies(key, input),
      keywords: `brief ${namesIn(brief.body.join(" "))}`,
    }, proseIn(brief));
  });

  return [...stories, ...briefs];
}

/** One entry for a whole edition: it carries every topic and company its stories do. */
function editionEntry(issue: SskAiIssue, stories: readonly HubEntry[]): HubEntry {
  return {
    title: issue.cardTitle,
    href: getIssuePath(issue),
    section: "tech-news",
    date: issue.datePublished,
    dateLabel: dayLabel(issue.datePublished),
    edition: `Weekly No. ${issue.edition.number}, full edition`,
    summary: clip(plain(issue.theme)),
    topics: common(stories.flatMap((story) => story.topics), 3),
    companies: common(stories.flatMap((story) => story.companies), 4),
    keywords: `edition ${issue.edition.periodLabel} ${issue.poster.headlines.join(" ")}`,
    whole: true,
  };
}

function common(values: readonly string[], limit: number) {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([value]) => value);
}

/**
 * A monthly development points back at the weekly story it recaps, so it takes that
 * story's date (for sorting) and tags. One without a weekly story sorts at month end.
 */
function monthlyDevelopments(issue: SskAiIssue, weekly: ReadonlyMap<string, HubEntry>): HubEntry[] {
  const path = getIssuePath(issue);
  const month = monthLabel(issue.edition.periodEnd);
  return (issue.monthly?.developments ?? []).map((development): HubEntry => {
    const anchor = developmentAnchor(development.name);
    const source = weekly.get(canonicalizeInternalHref(development.read.href));
    const key = entryKey(issue.edition.periodEnd.slice(0, 7), anchor);
    const input = { headline: development.name, type: development.lane ?? "", summary: plain(development.whatHappened) };
    return withBody({
      title: development.name,
      href: `${path}#${anchor}`,
      section: "monthly",
      date: source?.date ?? issue.edition.periodEnd,
      dateLabel: month,
      edition: `${month} review`,
      summary: clip(plain(development.whatHappened)),
      topics: source?.topics ?? tagTopics(key, input),
      companies: source?.companies ?? tagCompanies(key, input),
      keywords: namesIn(`${development.whatHappened} ${development.whyItMatters}`),
    }, proseIn(development));
  });
}

/**
 * November's review was written without links to the weekly stories. These pairs give a
 * recap its story's date, so it sorts right behind it. The rest sort at month end.
 */
const NOVEMBER_WEEKLY: Readonly<Record<string, string>> = {
  "GPT-6.2 Astra and Sol": "gpt-6-2-astra-sol",
  "Claude Fable 5.2 and Mythos 5.2": "claude-fable-mythos-5-2",
  "Gemini 4 Carbon, Hydrogen and Neon": "gemini-4-carbon",
  "Images 2.6 and Gemini Omni 1.2 Flash": "images-2-6",
  "Genie 4": "genie-4",
  "Antigravity scientific workflows": "agentic-cheminformatics",
  "Copilot Evals and UK AISI research": "copilot-evals",
  "Microsoft Agent 365": "microsoft-agent-365",
};

function novemberDevelopments(weekly: readonly HubEntry[]): HubEntry[] {
  const november = weekly.filter((entry) => entry.date.startsWith("2026-11"));
  return [...novemberStories, ...beyondModels].map((story): HubEntry => {
    const anchor = developmentAnchor(story.title);
    const key = entryKey("2026-11", anchor);
    const input = { headline: story.title, type: "", summary: story.body };
    const source = november.find((entry) => entry.href.endsWith(`#${NOVEMBER_WEEKLY[story.title]}`));
    return withBody({
      title: story.title,
      href: `${NOVEMBER_PATH}#${anchor}`,
      section: "monthly",
      date: source?.date ?? "2026-11-30",
      dateLabel: "November 2026",
      edition: "November 2026 review",
      summary: clip(story.body),
      topics: tagTopics(key, input),
      companies: tagCompanies(key, input),
      keywords: story.sources.map(([label]) => label).join(" "),
    }, `${story.body} ${story.action}`);
  });
}

function monthlyReviews(developments: readonly HubEntry[]): HubEntry[] {
  return getMonthlyArchive().map((review): HubEntry => {
    const summary = clip(plain(review.summary));
    const own = developments.filter((entry) => entry.href.startsWith(`${review.path}#`));
    return {
      title: review.title,
      href: review.path,
      section: "monthly",
      date: review.datePublished,
      dateLabel: dayLabel(review.datePublished),
      edition: "Monthly review",
      summary: review.title.includes(summary) ? "" : summary,
      topics: common(own.flatMap((entry) => entry.topics), 3),
      companies: common(own.flatMap((entry) => entry.companies), 4),
      keywords: `month in review recap ${review.badges.join(" ")}`,
      whole: true,
    };
  });
}

function articles(): HubEntry[] {
  return getTechContentArticlesByDate().map((article): HubEntry => {
    const input = { headline: article.title, type: `${article.kind} ${article.topic}`, summary: article.cardCopy };
    return withBody({
      title: article.title,
      href: `${TECH_CONTENT.path}/${article.slug}`,
      section: "tech-content",
      date: article.datePublished,
      dateLabel: monthLabel(article.datePublished),
      edition: article.kind,
      summary: clip(article.cardCopy),
      topics: tagTopics(entryKey(article.datePublished, article.slug), input),
      companies: [],
      keywords: [article.kind, article.topic, article.inside, ...(article.skills ?? []), ...article.facts.map((fact) => fact.value)].join(" "),
    }, articleText(article.slug));
  });
}

const finder: HubEntry = {
  title: "AI Model Finder",
  href: FINDER_PATH,
  section: "tools",
  date: "2026-12-01",
  dateLabel: "December 2026",
  edition: "Free tool",
  summary: "Find models for your task, estimate API costs and check retirement dates. No account required.",
  topics: ["models"],
  companies: [],
  keywords: "tool compare models pricing price cost calculator tokens budget retirement deprecation choose",
};

let cached: readonly HubEntry[] | null = null;

/** The whole index, newest first. On the same day weekly stories come first, then recaps, then full editions. */
export function getHubIndex(): readonly HubEntry[] {
  if (cached) return cached;
  const issues = getAllIssues();
  const weeklyIssues = issues.filter((issue) => issue.edition.kind === "weekly");
  const perIssue = weeklyIssues.map((issue) => ({ issue, entries: weeklyEntries(issue) }));
  const stories = perIssue.flatMap(({ entries }) => entries);
  const byHref = new Map(stories.map((entry) => [entry.href, entry]));
  const developments = [
    ...novemberDevelopments(stories),
    ...issues.filter((issue) => issue.monthly).flatMap((issue) => monthlyDevelopments(issue, byHref)),
  ];
  const all = [
    ...stories,
    ...articles(),
    finder,
    ...developments,
    ...perIssue.map(({ issue, entries }) => editionEntry(issue, entries)),
    ...monthlyReviews(developments),
  ];
  // Stable sort: entries of one day keep the order above.
  cached = all.sort((a, b) => b.date.localeCompare(a.date));
  return cached;
}

function facet(rules: readonly { id: string; label: string }[], read: (entry: HubEntry) => readonly string[]): HubFacet[] {
  const index = getHubIndex();
  return rules
    .map(({ id, label }) => ({ id, label, count: index.filter((entry) => read(entry).includes(id)).length }))
    .filter(({ count }) => count > 0);
}

/** Filters with their counts, as `searchHub()` applies them; anything without a result is left out. */
export function getHubFacets(): HubFacets {
  return {
    topics: facet(TOPICS, (entry) => (entry.whole ? [] : entry.topics)),
    companies: facet(COMPANIES, (entry) => (entry.whole ? [] : entry.companies)).sort((a, b) => b.count - a.count),
    sections: facet(HUB_SECTIONS.map(({ id, name }) => ({ id, label: name })), (entry) => [entry.section]),
  };
}
