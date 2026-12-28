import Image from "next/image";
import Link from "next/link";

import { FoldMemory } from "@/components/ssk-ai/fold-memory";
import { HubIndexHead, HubItem, HubSubscribe } from "@/components/ssk-ai/hub-index";
import { LeadEdition } from "@/components/ssk-ai/hub-lead-edition";
import { NewsroomCalendar } from "@/components/ssk-ai/newsroom-calendar";
import { displayTitle } from "@/lib/hub-search";
import { getIssuePath, isEditorialImageAvailable, TECH_NEWS, type SskAiIssue } from "@/lib/ssk-ai";
import type { MonthCalendar } from "@/lib/ssk-ai/calendar";
import type { EditorialImageVisual } from "@/lib/ssk-ai/types";
import { WEEKLY_CADENCE_RULES, formatLongDate, monthName, type PlannedEdition } from "@/lib/ssk-ai/schedule";

function editionLabel(issue: SskAiIssue) {
  return issue.edition.kind === "monthly" ? "Month in review" : `Weekly No. ${issue.edition.number}`;
}

/** The edition's hero artwork, when it has one and the file actually exists. */
function editionArt(issue: SskAiIssue): EditorialImageVisual | null {
  return issue.hero && isEditorialImageAvailable(issue.hero.src) ? issue.hero : null;
}

export function EditionCard({ issue }: { issue: SskAiIssue }) {
  const href = getIssuePath(issue);
  const art = editionArt(issue);

  return (
    <article className="card ssk-edition">
      <div className="ssk-edition__rule">
        <span className="meta-pill">{editionLabel(issue)}</span>
        <span className="ssk-edition__period">{issue.edition.periodLabel}</span>
      </div>
      {art ? (
        // Decorative duplicate of the title link: hidden from the accessibility
        // tree and the tab order so the card is announced once, via its title.
        <Link className="ssk-edition__media" href={href} aria-hidden="true" tabIndex={-1}>
          <Image
            src={art.src}
            alt=""
            width={art.width}
            height={art.height}
            sizes="(max-width: 780px) 100vw, 420px"
          />
        </Link>
      ) : null}
      <h3 className="ssk-edition__title">
        <Link href={href}>{issue.cardTitle}</Link>
      </h3>
      <p className="ssk-edition__theme">{issue.theme}</p>
      <p className="ssk-edition__byline">
        Published <time dateTime={issue.datePublished}>{formatLongDate(issue.datePublished)}</time>
        <span aria-hidden="true"> · </span>
        {issue.monthly
          ? `${issue.monthly.developments.length} developments`
          : `${(issue.stories ?? []).length} ${(issue.stories ?? []).length === 1 ? "story" : "stories"}`}
      </p>
      <Link className="inline-link" href={href}>
        <span>Read this edition</span>
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

/** Newest first, one group per month the edition's week ends in. */
function groupByMonth(issues: readonly SskAiIssue[]) {
  const groups: { key: string; label: string; issues: SskAiIssue[] }[] = [];
  for (const issue of issues) {
    const key = issue.edition.periodEnd.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last?.key === key) {
      last.issues.push(issue);
    } else {
      const [year, month] = key.split("-").map(Number);
      groups.push({ key, label: `${monthName(month)} ${year}`, issues: [issue] });
    }
  }
  return groups;
}

/** Months open from the newest until at least this many editions show; the rest start closed. */
const EDITIONS_IN_VIEW = 5;

function EarlierEditions({ issues }: { issues: readonly SskAiIssue[] }) {
  const groups = groupByMonth(issues);
  return (
    <section className="hub-index__section" aria-labelledby="ssk-archive-title">
      <div className="container">
        <h2 id="ssk-archive-title" className="hub-heading">
          Earlier editions
        </h2>
        <FoldMemory name="tech-news">
          {groups.map((group, index) => {
            const shownBefore = groups.slice(0, index).reduce((total, { issues: list }) => total + list.length, 0);
            return (
              <details className="hub-fold" key={group.key} data-fold={group.key} open={shownBefore < EDITIONS_IN_VIEW}>
                <summary>
                  <h3>{group.label}</h3>
                  <span className="hub-fold__count">
                    {group.issues.length} {group.issues.length === 1 ? "edition" : "editions"}
                  </span>
                </summary>
                <ul className="hub-items list-reset">
                  {group.issues.map((issue) => {
                    const stories = issue.stories?.length ?? 0;
                    return (
                      <HubItem
                        key={issue.slug}
                        href={getIssuePath(issue)}
                        title={displayTitle(issue.cardTitle)}
                        label={issue.edition.periodLabel}
                        summary={issue.theme}
                        count={`${stories} ${stories === 1 ? "story" : "stories"}`}
                        level={4}
                      />
                    );
                  })}
                </ul>
              </details>
            );
          })}
        </FoldMemory>
      </div>
    </section>
  );
}

/** Reference material, closed by default: this month's plan and the weekly publishing rules. */
function PublishingSchedule({ year, month, windows }: { year: number; month: number; windows: PlannedEdition[] }) {
  return (
    <section className="hub-index__section" aria-labelledby="ssk-cadence-title">
      <div className="container">
        <details className="hub-fold hub-fold--lone">
          <summary>
            <h2 id="ssk-cadence-title">Publishing schedule</h2>
          </summary>
          <h3 id="ssk-calendar-title" className="hub-fold__title">
            {monthName(month)} {year}
          </h3>
          <ol className="hub-plan list-reset">
            {windows.map((window) => (
              <li key={`${window.kind}-${window.index}`}>
                <span>{window.periodLabel}</span>
                <span>
                  {window.slug && window.title ? (
                    <Link href={`${TECH_NEWS.path}/${window.slug}`}>{displayTitle(window.title)}</Link>
                  ) : (
                    "Not written yet"
                  )}
                </span>
                <span>
                  {window.status === "published"
                    ? `Published ${formatLongDate(window.publishedOn ?? window.publishOn)}`
                    : `Due ${formatLongDate(window.publishOn)}`}
                </span>
              </li>
            ))}
          </ol>
          <h3 className="hub-fold__title">Every month</h3>
          <dl className="hub-rules">
            {WEEKLY_CADENCE_RULES.map((rule) => (
              <div key={rule.window}>
                <dt>{rule.window}</dt>
                <dd>
                  <strong>{rule.publishes}</strong> {rule.note}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      </div>
    </section>
  );
}

export function TechNewsDesk({
  issues,
  plan,
  calendar,
}: {
  issues: readonly SskAiIssue[];
  plan: { year: number; month: number; windows: PlannedEdition[] };
  calendar: { months: MonthCalendar[]; initialIndex: number; initialSelected: string | null };
}) {
  const [latest, ...previous] = issues;

  return (
    <main id="main-content" className="page-shell ssk-page ssk-hub hub-index">
      <HubIndexHead
        title={TECH_NEWS.name}
        tagline={TECH_NEWS.tagline}
        search={{ section: "tech-news", label: "Search Tech News" }}
      />
      {latest ? <LeadEdition issue={latest} headingId="ssk-front-title" /> : null}
      {previous.length > 0 ? <EarlierEditions issues={previous} /> : null}
      <section className="hub-index__section" aria-labelledby="ssk-newsroom-title">
        <div className="container">
          <h2 id="ssk-newsroom-title" className="hub-heading">
            Browse by date
          </h2>
          <p className="hub-index__note">Pick a day to open its news. Days without an edition yet show when it is due.</p>
          <NewsroomCalendar {...calendar} />
        </div>
      </section>
      <PublishingSchedule {...plan} />
      <HubSubscribe />
    </main>
  );
}
