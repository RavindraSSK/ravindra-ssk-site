import Image from "next/image";
import Link from "next/link";

import { LeadEdition } from "@/components/ssk-ai/hub-lead";
import { HubMonths } from "@/components/ssk-ai/hub-months";
import { HubAbout, HubItem, HubListHead, HubOpening, HubPanel } from "@/components/ssk-ai/hub-section-page";
import { NewsroomCalendar } from "@/components/ssk-ai/newsroom-calendar";
import { displayTitle } from "@/lib/hub-search";
import { getIssuePath, getMonthKey, isEditorialImageAvailable, TECH_NEWS, type SskAiIssue } from "@/lib/ssk-ai";
import type { MonthCalendar } from "@/lib/ssk-ai/calendar";
import { HUB_SECTIONS } from "@/lib/ssk-ai/hub-sections";
import type { EditorialImageVisual } from "@/lib/ssk-ai/types";
import { MONTHLY_PATH } from "@/lib/ssk-ai/standalone-pages";
import {
  WEEKLY_CADENCE_RULES,
  formatLongDate,
  formatMonthRange,
  monthName,
  type PlannedEdition,
} from "@/lib/ssk-ai/schedule";

/** How many months of the list start open. The rest stay in the page, folded. */
const OPEN_MONTHS = 2;

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** The edition's hero artwork, when it has one and the file actually exists. */
function editionArt(issue: SskAiIssue): EditorialImageVisual | null {
  return issue.hero && isEditorialImageAvailable(issue.hero.src) ? issue.hero : null;
}

/** An edition as a card: the November 2026 review lists its four weeks this way. */
export function EditionCard({ issue }: { issue: SskAiIssue }) {
  const href = getIssuePath(issue);
  const art = editionArt(issue);

  return (
    <article className="card ssk-edition">
      <div className="ssk-edition__rule">
        <span className="meta-pill">Weekly No. {issue.edition.number}</span>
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
        {plural(issue.stories?.length ?? 0, "story", "stories")}
      </p>
      <Link className="inline-link" href={href}>
        <span>Read this edition</span>
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

function EditionRow({ issue }: { issue: SskAiIssue }) {
  const art = editionArt(issue);
  const { number, periodLabel, periodStart, periodEnd } = issue.edition;
  const briefs = issue.briefs?.items.length ?? 0;

  return (
    <HubItem
      href={getIssuePath(issue)}
      heading="h4"
      title={displayTitle(issue.cardTitle)}
      summary={issue.theme}
      strong={`No. ${number}`}
      details={[
        // The month heading above already gives the year.
        periodLabel.replace(/, \d{4}$/, ""),
        plural(issue.stories?.length ?? 0, "story", "stories") + (briefs ? `, ${plural(briefs, "brief", "briefs")}` : ""),
      ]}
      media={
        art ? (
          <Image src={art.src} alt="" width={art.width} height={art.height} sizes="(max-width: 639px) 104px, 176px" />
        ) : (
          <HubPanel
            month={getMonthKey(issue)}
            days={[Number(periodStart.slice(8)), Number(periodEnd.slice(8))]}
            title={`No. ${number}`}
          />
        )
      }
    />
  );
}

/** Every edition before the lead one, by the month it covers, newest first. */
function EditionList({ issues }: { issues: readonly SskAiIssue[] }) {
  const months = new Map<string, SskAiIssue[]>();
  for (const issue of issues) {
    const key = getMonthKey(issue);
    months.set(key, [...(months.get(key) ?? []), issue]);
  }

  return (
    <section className="hub-stories" aria-labelledby="ssk-archive-title">
      <div className="container">
        <HubListHead
          id="ssk-archive-title"
          search="tech-news"
          title="Earlier editions"
          status={`${plural(issues.length, "edition", "editions")}, newest first`}
        />
        <HubMonths>
          {[...months].map(([month, editions], index) => (
            // Native <details>: folded months are still in the page for search engines and find-in-page.
            <details className="hub-fold" key={month} data-month={month} open={index < OPEN_MONTHS} suppressHydrationWarning>
              <summary>
                <h3 className="hub-fold__title">{formatMonthRange(month, month)}</h3>
                <span className="hub-fold__count">{plural(editions.length, "edition", "editions")}</span>
              </summary>
              <ul className="hub-rows list-reset">
                {editions.map((issue) => (
                  <EditionRow key={issue.slug} issue={issue} />
                ))}
              </ul>
            </details>
          ))}
        </HubMonths>
        <p className="hub-after">
          Looking for month-end recaps? <Link href={MONTHLY_PATH}>Browse Monthly Reviews</Link>
        </p>
      </div>
    </section>
  );
}

/** The publishing rhythm and this month's plan, folded: useful to know, never in the way. */
function PublishingNotes({ year, month, windows }: { year: number; month: number; windows: readonly PlannedEdition[] }) {
  return (
    <section className="hub-notes" aria-labelledby="ssk-cadence-title">
      <div className="container">
        <details className="hub-fold hub-fold--notes">
          <summary>
            <h2 id="ssk-cadence-title" className="hub-fold__title">
              How this desk publishes
            </h2>
          </summary>
          <div className="hub-notes__body">
            <div>
              <p>
                {TECH_NEWS.tagline}. {TECH_NEWS.blurb}
              </p>
              <table className="hub-table">
                <caption>
                  News is collected while its window runs and goes out the morning after the window closes, the way a
                  paper dates an edition rather than a feed timestamping a post.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Coverage window</th>
                    <th scope="col">Publishes</th>
                    <th scope="col">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {WEEKLY_CADENCE_RULES.map((rule) => (
                    <tr key={rule.window}>
                      <th scope="row">{rule.window}</th>
                      <td>{rule.publishes}</td>
                      <td>{rule.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h3 id="ssk-calendar-title" className="hub-notes__title">
                {monthName(month)} {year} desk
              </h3>
              <p>
                Every window this month, and what is filling it. A window stays marked scheduled until its edition is
                written — nothing is auto-generated.
              </p>
              <ol className="hub-plan list-reset">
                {windows.map((window) => {
                  const published = window.status === "published";
                  return (
                    <li key={window.index}>
                      <p className="hub-plan__window">
                        <strong>{window.label}</strong> <span>{window.periodLabel}</span>
                      </p>
                      <p>
                        <span className="hub-plan__status" data-status={window.status}>
                          {published ? "Published" : "Scheduled"}
                        </span>{" "}
                        {published
                          ? formatLongDate(window.publishedOn ?? window.publishOn)
                          : `for ${formatLongDate(window.publishOn)}`}
                      </p>
                      {window.slug && window.title ? (
                        <Link href={`${TECH_NEWS.path}/${window.slug}`} prefetch={false}>
                          {displayTitle(window.title)}
                        </Link>
                      ) : (
                        <p>Awaiting the edition for this window.</p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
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
  /** Weekly editions, newest first. */
  issues: readonly SskAiIssue[];
  plan: { year: number; month: number; windows: PlannedEdition[] };
  calendar: { months: MonthCalendar[]; initialIndex: number; initialSelected: string | null };
}) {
  const [latest, ...earlier] = issues;
  const about = HUB_SECTIONS.find(({ id }) => id === "tech-news")?.about ?? TECH_NEWS.tagline;

  return (
    <main id="main-content" className="page-shell ssk-page hub-page">
      <HubOpening
        title={TECH_NEWS.name}
        line={about}
        count={`${plural(issues.length, "weekly edition", "weekly editions")}, ${formatMonthRange(getMonthKey(issues[issues.length - 1]), getMonthKey(latest))}`}
      />
      <LeadEdition issue={latest} titleId="ssk-front-title" onField />
      {earlier.length > 0 ? <EditionList issues={earlier} /> : null}
      <section className="hub-dates" aria-labelledby="ssk-newsroom-title">
        <div className="container">
          <h2 id="ssk-newsroom-title" className="hub-heading">
            Browse by date
          </h2>
          <p className="hub-dates__note">
            Pick a day to open its story. A day without one opens that week&rsquo;s edition.
          </p>
          <NewsroomCalendar {...calendar} />
        </div>
      </section>
      <PublishingNotes {...plan} />
      <HubAbout />
    </main>
  );
}
