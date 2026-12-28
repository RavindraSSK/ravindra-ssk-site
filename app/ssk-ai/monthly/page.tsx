import Image from "next/image";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { LeadItem } from "@/components/ssk-ai/hub-lead";
import { HubAbout, HubItem, HubListHead, HubOpening, HubPanel } from "@/components/ssk-ai/hub-section-page";
import { TECH_NEWS } from "@/lib/ssk-ai";
import { getMonthlyArchive, type MonthlyArchiveEntry } from "@/lib/ssk-ai/monthly/archive";
import { formatLongDate, formatMonthRange } from "@/lib/ssk-ai/schedule";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { FINDER_PATH, MONTHLY_PATH, experienceMetadata } from "@/lib/ssk-ai/standalone-pages";

const archive = getMonthlyArchive();
const [latest, ...earlier] = archive;
const first = archive[archive.length - 1].month;
const last = latest.month;

const title = "Monthly AI Reviews | SSK AI Hub";
const inside = latest.replay
  ? `practical takeaways, visual summaries and the interactive ${latest.label.split(" ")[0]} replay`
  : "practical takeaways and visual summaries";
const description = `Explore monthly AI reviews from ${formatMonthRange(first, last, " to ")}, including ${inside}.`;
export const metadata = experienceMetadata(MONTHLY_PATH, title, description);

const statsLine = (entry: MonthlyArchiveEntry) => entry.stats.map((stat) => `${stat.value} ${stat.label}`).join(", ");

/** The month's cover, or its calendar when it has none. */
function MonthArt({ entry, sizes, lead = false }: { entry: MonthlyArchiveEntry; sizes: string; lead?: boolean }) {
  const { art, month, label } = entry;
  if (!art) {
    return <HubPanel month={month} title={label.split(" ")[0]} />;
  }
  return (
    <Image
      src={art.src}
      alt=""
      width={art.width}
      height={art.height}
      sizes={sizes}
      preload={lead}
      loading={lead ? "eager" : "lazy"}
      fetchPriority={lead ? "high" : undefined}
    />
  );
}

export default function MonthlyReviewsPage() {
  return (
    <main id="main-content" className="page-shell ssk-page hub-page">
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

      <HubOpening
        title="Monthly Reviews"
        line="The month in AI, with practical takeaways and interactive editions."
        count={`${archive.length} ${archive.length === 1 ? "review" : "reviews"}, ${formatMonthRange(first, last)}`}
      />

      <LeadItem
        titleId="ssk-month-latest"
        href={latest.path}
        media={<MonthArt entry={latest} sizes="(max-width: 899px) 100vw, 620px" lead />}
        label="Latest review"
        detail={`Published ${formatLongDate(latest.datePublished)}`}
        title={latest.title}
        action={
          <>
            <Link className="hub-button" href={latest.path}>
              Read the {latest.label.split(" ")[0]} review
            </Link>
            {latest.replay ? (
              <Link className="hub-lead__quiet" href={latest.replay}>
                Open the interactive replay
              </Link>
            ) : null}
          </>
        }
      >
        <p className="hub-lead__summary">{latest.intro}</p>
        {latest.stats.length > 0 ? <p className="hub-lead__stats">{statsLine(latest)}</p> : null}
      </LeadItem>

      <section className="hub-stories" aria-labelledby="ssk-month-all">
        <div className="container">
          <HubListHead
            id="ssk-month-all"
            search="monthly"
            title="Earlier reviews"
            status={`${earlier.length} ${earlier.length === 1 ? "review" : "reviews"}, newest first`}
          />
          <ul className="hub-rows list-reset">
            {earlier.map((entry) => (
              <HubItem
                key={entry.month}
                href={entry.path}
                media={<MonthArt entry={entry} sizes="(max-width: 639px) 104px, 176px" />}
                title={entry.title}
                // October's theme is the second half of its title.
                summary={entry.title.includes(entry.summary) ? statsLine(entry) : entry.summary}
                strong={entry.label}
                details={[`Published ${formatLongDate(entry.datePublished)}`]}
              />
            ))}
          </ul>
          <p className="hub-after">
            For the week-by-week record, see <Link href={TECH_NEWS.path}>{TECH_NEWS.name}</Link>. Choosing a model?{" "}
            <Link href={FINDER_PATH}>Find my AI model</Link>
          </p>
        </div>
      </section>
      <HubAbout />
    </main>
  );
}
