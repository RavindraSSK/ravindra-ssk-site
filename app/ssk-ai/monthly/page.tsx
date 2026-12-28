import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { HubIndexHead, HubItem, HubSubscribe } from "@/components/ssk-ai/hub-index";
import { MonthArt } from "@/components/ssk-ai/monthly-editorial";
import { getMonthlyArchive, type MonthlyArchiveEntry } from "@/lib/ssk-ai/monthly/archive";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { MONTHLY_PATH, NOVEMBER_PATH, experienceMetadata } from "@/lib/ssk-ai/standalone-pages";

const title = "Monthly AI Reviews | SSK AI Hub";
const description =
  "Explore monthly AI reviews from August to November 2026, including practical takeaways, visual summaries and the interactive November replay.";
export const metadata = experienceMetadata(MONTHLY_PATH, title, description);

const statLine = (entry: MonthlyArchiveEntry) => entry.stats.map(({ value, label }) => `${value} ${label}`).join(", ");

export default function MonthlyReviewsPage() {
  const archive = getMonthlyArchive();
  const [latest, ...earlier] = archive;

  return (
    <main id="main-content" className="page-shell ssk-page hub-index">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Monthly AI Reviews",
          description,
          url: `${DEFAULT_SITE_URL}${MONTHLY_PATH}`,
          isPartOf: { "@id": `${DEFAULT_SITE_URL}/#website` },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: archive.map((entry, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${DEFAULT_SITE_URL}${entry.path}`,
              name: entry.title,
            })),
          },
          hasPart: archive.map((entry) => ({
            "@type": "Article",
            headline: entry.title,
            url: `${DEFAULT_SITE_URL}${entry.path}`,
            datePublished: entry.datePublished,
          })),
        }}
      />

      <HubIndexHead
        title="Monthly Reviews"
        tagline="The month in AI, with practical takeaways"
        search={{ section: "monthly", label: "Search Monthly Reviews" }}
      />

      {latest ? (
        <section className="hub-lead" aria-labelledby="ssk-month-latest">
          <div className="container hub-lead__grid hub-lead__grid--split">
            <Link className="hub-lead__media" href={latest.path} aria-hidden="true" tabIndex={-1}>
              <MonthArt entry={latest} sizes="(max-width: 899px) 100vw, 640px" priority />
            </Link>
            <div>
              <p className="hub-lead__edition">
                <strong>Latest review</strong> <span>{latest.label}</span>
              </p>
              <h2 id="ssk-month-latest" className="hub-lead__title">
                <Link href={latest.path}>{latest.title}</Link>
              </h2>
              <p className="hub-lead__theme">{latest.summary}</p>
              <p className="hub-lead__facts">{statLine(latest)}</p>
              <div className="hub-lead__actions">
                <Link className="hub-button" href={latest.path}>
                  Read the review
                </Link>
                {latest.path === NOVEMBER_PATH ? (
                  <Link className="hub-button hub-button--quiet" href={`${NOVEMBER_PATH}#replay`}>
                    Open the interactive replay
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {earlier.length > 0 ? (
        <section className="hub-index__section" aria-labelledby="ssk-month-all">
          <div className="container">
            <h2 id="ssk-month-all" className="hub-heading">
              Earlier reviews
            </h2>
            <ul className="hub-items hub-items--first list-reset">
              {earlier.map((entry) => (
                <HubItem
                  key={entry.month}
                  href={entry.path}
                  title={entry.title}
                  label={entry.label}
                  // Some reviews use the end of their title as the summary; once is enough.
                  summary={entry.title.includes(entry.summary) ? undefined : entry.summary}
                  count={statLine(entry)}
                  media={<MonthArt entry={entry} sizes="(max-width: 639px) 112px, 220px" />}
                />
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      <HubSubscribe />
    </main>
  );
}
