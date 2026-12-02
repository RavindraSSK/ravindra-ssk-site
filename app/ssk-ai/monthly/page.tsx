import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { LinkedInSubscribe } from "@/components/ssk-ai/linkedin-subscribe";
import { MonthArt, MonthCard } from "@/components/ssk-ai/monthly-editorial";
import { SSK_AI_HUB, TECH_NEWS } from "@/lib/ssk-ai";
import { getMonthlyArchive, NOVEMBER_STATS } from "@/lib/ssk-ai/monthly/archive";
import { novemberIntro, novemberTitle } from "@/lib/ssk-ai/monthly/november-2026";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { FINDER_PATH, MONTHLY_PATH, NOVEMBER_PATH, experienceMetadata } from "@/lib/ssk-ai/standalone-pages";

const title = "Monthly AI Reviews | SSK AI Hub";
const description =
  "Explore monthly AI reviews from August to November 2026, including practical takeaways, visual summaries and the interactive November replay.";
export const metadata = experienceMetadata(MONTHLY_PATH, title, description);

export default function MonthlyReviewsPage() {
  const archive = getMonthlyArchive();
  const [latest] = archive;

  return (
    <main id="main-content" className="page-shell ssk-page ssk-hub">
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

      <section className="section section--tight">
        <div className="container">
          <nav aria-label="Breadcrumb" className="ssk-kicker">
            <Link href={SSK_AI_HUB.path}>{SSK_AI_HUB.name}</Link>
            <span aria-hidden="true"> · </span>
            <span aria-current="page">Monthly Reviews</span>
          </nav>
          <div className="ssk-masthead">
            <p className="ssk-masthead__rule">
              <span>{archive.length} monthly reviews</span>
              <span aria-hidden="true">·</span>
              <span>August–November 2026</span>
              <span aria-hidden="true">·</span>
              <span>Published at month end</span>
            </p>
            <h1 className="ssk-masthead__title">Monthly Reviews</h1>
            <p className="ssk-masthead__tagline">The month in AI, with practical takeaways and interactive editions.</p>
          </div>
          <p className="ssk-hub__intro">
            Each review reads a whole month as one arc: the developments that mattered, what you can actually do with
            them, and links back to the weekly editions and primary sources. For the week-by-week record, see{" "}
            <Link className="inline-link" href={TECH_NEWS.path}>
              {TECH_NEWS.name}
            </Link>
            .
          </p>
        </div>
      </section>

      {latest ? (
        <section className="section section--tight" aria-labelledby="ssk-month-latest">
          <div className="container">
            <h2 id="ssk-month-latest" className="ssk-hub__section-title">
              Latest review
            </h2>
            <article className="card ssk-month-feature">
              <Link className="ssk-month-feature__media" href={NOVEMBER_PATH} aria-hidden="true" tabIndex={-1}>
                <MonthArt entry={latest} sizes="(max-width: 900px) 100vw, 640px" priority />
              </Link>
              <div className="ssk-month-feature__body">
                <p className="ssk-month-card__rule">
                  <span className="meta-pill">November 2026</span>
                  <span className="ssk-month-card__count">New · Interactive</span>
                </p>
                <h3 className="ssk-month-feature__title">
                  <Link href={NOVEMBER_PATH}>November 2026: {novemberTitle}</Link>
                </h3>
                <p className="ssk-month-feature__lede">{novemberIntro[0]}</p>
                <ul className="ssk-glance ssk-glance--four" aria-label="November at a glance">
                  {NOVEMBER_STATS.map((stat) => (
                    <li key={stat.label}>
                      <strong>{stat.value}</strong>
                      <span>{stat.label}</span>
                    </li>
                  ))}
                </ul>
                <div className="ssk-review__actions">
                  <Link className="button button--primary" href={NOVEMBER_PATH}>
                    Read the November review <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="button button--secondary" href={`${NOVEMBER_PATH}#replay`}>
                    Open the interactive replay
                  </Link>
                  <Link className="inline-link" href={FINDER_PATH}>
                    Find my AI model <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>
      ) : null}

      <section className="section section--tight" aria-labelledby="ssk-month-all">
        <div className="container">
          <h2 id="ssk-month-all" className="ssk-hub__section-title">
            All monthly reviews
          </h2>
          <div className="ssk-month-grid">
            {archive.map((entry, index) => (
              <MonthCard key={entry.month} entry={entry} index={index} total={archive.length} />
            ))}
          </div>
          <LinkedInSubscribe />
        </div>
      </section>
    </main>
  );
}
