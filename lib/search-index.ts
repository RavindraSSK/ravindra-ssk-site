import { exploreLinks, portfolioLinks, sskAiLinks } from "@/lib/navigation";
import { getPageContent } from "@/lib/site-content";
import {
  getAllIssues,
  getIssuePath,
  getMonthlyPath,
  getTechContentArticlesByDate,
  TECH_CONTENT,
  TECH_NEWS,
} from "@/lib/ssk-ai";

export type SearchEntry = {
  /** Shown as the result title. */
  title: string;
  href: string;
  /** Small label on the right: Page, Project, Role, Tech News… */
  kind: string;
  /** One-line context under the title. */
  hint: string;
  /** Extra words that should match but aren't shown. */
  keywords?: string;
};

const decode = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&mdash;|&#8212;/g, "—")
    .replace(/&rarr;/g, "→")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Projects and roles straight from portfolio.html, so the index never drifts from the page. */
function portfolioEntries(): SearchEntry[] {
  const html = getPageContent("portfolio");
  const entries: SearchEntry[] = [];

  for (const match of html.matchAll(/<h3 class="timeline-role">([\s\S]*?)<\/h3>/g)) {
    entries.push({ title: decode(match[1]), href: "/portfolio#experience", kind: "Role", hint: "Experience" });
  }

  const projectsStart = html.indexOf('id="projects"');
  const projectsEnd = html.indexOf('id="education"');
  const projects = projectsStart > -1 ? html.slice(projectsStart, projectsEnd > -1 ? projectsEnd : undefined) : "";
  for (const article of projects.split("<article").slice(1)) {
    const heading = article.match(/<p class="card-heading">([\s\S]*?)<\/p>/);
    if (!heading) continue;
    const tags = [...article.matchAll(/<span class="tag">([\s\S]*?)<\/span>/g)].map((m) => decode(m[1]));
    entries.push({
      title: decode(heading[1]),
      href: "/portfolio#projects",
      kind: "Project",
      hint: tags.slice(0, 4).join(" · ") || "Portfolio project",
      keywords: tags.join(" "),
    });
  }
  return entries;
}

let cached: SearchEntry[] | null = null;

export function getSearchIndex(): SearchEntry[] {
  if (cached) return cached;

  const pages: SearchEntry[] = [
    { title: "Home", href: "/", kind: "Page", hint: "ML & AI Engineer — overview" },
    { title: "Portfolio", href: "/portfolio", kind: "Page", hint: "Experience, projects, skills, certifications" },
    { title: "About", href: "/about", kind: "Page", hint: "Background, research interests, story" },
    { title: "Contact", href: "/contact", kind: "Page", hint: "Email, LinkedIn, GitHub", keywords: "hire email linkedin github resume" },
    { title: "Insights", href: "/explore", kind: "Page", hint: "Photography, fitness, music" },
    { title: "SSK AI Hub", href: "/ssk-ai", kind: "Page", hint: "AI news, guides, monthly reviews, tools" },
    { title: TECH_NEWS.name, href: TECH_NEWS.path, kind: "Section", hint: "Weekly AI editions" },
    { title: TECH_CONTENT.name, href: TECH_CONTENT.path, kind: "Section", hint: "Guides, tutorials, research notes" },
    { title: "Monthly Reviews", href: "/ssk-ai/monthly", kind: "Section", hint: "Month-in-review archive" },
  ];

  const nav: SearchEntry[] = [...portfolioLinks, ...exploreLinks, ...sskAiLinks]
    .filter(([, href]) => !pages.some((page) => page.href === href))
    .map(([label, href, description]) => ({ title: label, href, kind: "Page", hint: description }));

  const articles: SearchEntry[] = getTechContentArticlesByDate().map((article) => ({
    title: article.title,
    href: `${TECH_CONTENT.path}/${article.slug}`,
    kind: "Guide",
    hint: article.description,
    keywords: [article.topic, article.kind, ...(article.skills ?? [])].join(" "),
  }));

  const issues: SearchEntry[] = getAllIssues().map((issue) => {
    const monthly = issue.edition.kind === "monthly";
    return {
      title: issue.cardTitle,
      href: monthly ? getMonthlyPath(issue) : getIssuePath(issue),
      kind: monthly ? "Monthly" : "Tech News",
      hint: `${issue.dateLabel} — ${issue.theme}`,
    };
  });

  const seen = new Set<string>();
  cached = [...pages, ...nav, ...portfolioEntries(), ...articles, ...issues].filter((entry) => {
    const key = `${entry.title}|${entry.href}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return cached;
}
