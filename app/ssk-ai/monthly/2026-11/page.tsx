import Image from "next/image";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { LinkedInSubscribe } from "@/components/ssk-ai/linkedin-subscribe";
import { NovemberEditorial } from "@/components/ssk-ai/monthly-editorial";
import { EditionCard } from "@/components/ssk-ai/news-desk";
import { StandaloneExperience } from "@/components/ssk-ai/standalone-experience";
import { personSchema } from "@/lib/content";
import { getWeeklyIssues, SSK_AI_HUB, TECH_NEWS } from "@/lib/ssk-ai";
import { availableArt, getMonthlyArchive, getMonthlyNeighbours, NOVEMBER_ART, NOVEMBER_STATS } from "@/lib/ssk-ai/monthly/archive";
import { novemberTitle } from "@/lib/ssk-ai/monthly/november-2026";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { MONTHLY_PATH, NOVEMBER_PATH, FINDER_PATH, experienceMetadata, readReplayHtml } from "@/lib/ssk-ai/standalone-pages";

const heading = `November 2026: ${novemberTitle}`;
const title = "November 2026 AI Month in Review | SSK AI Hub";
const description =
  "Explore 10 selected AI developments from November 2026, practical model choices, costs, research, agent governance, and the interactive replay.";

// Branded artwork is used only when the exact-logo composites are present in public/.
const hero = availableArt(NOVEMBER_ART.hero);
const overview = availableArt(NOVEMBER_ART.overview);
const social = availableArt(NOVEMBER_ART.social);

export const metadata = experienceMetadata(NOVEMBER_PATH, title, description, "article", {
  socialTitle: heading,
  publishedTime: "2026-12-01",
  ...(social ? { image: { url: `${DEFAULT_SITE_URL}${social.src}`, width: social.width, height: social.height, alt: social.alt } } : {}),
});
export const dynamic = "force-static";

export default function NovemberReviewPage() {
  const weeklies = getWeeklyIssues()
    .filter((issue) => issue.edition.periodStart.startsWith("2026-11"))
    .sort((a, b) => a.edition.number - b.edition.number);
  const archive = getMonthlyArchive();
  const position = archive.length - archive.findIndex((entry) => entry.month === "2026-11");
  const { older } = getMonthlyNeighbours("2026-11");

  return (
    <main id="main-content" className="page-shell ssk-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: heading,
          description,
          datePublished: "2026-12-01",
          author: { "@type": "Person", "@id": personSchema["@id"], name: personSchema.name, alternateName: personSchema.alternateName, url: personSchema.url },
          publisher: { "@type": "Organization", name: "SSK AI Hub", url: `${DEFAULT_SITE_URL}/ssk-ai`, logo: { "@type": "ImageObject", url: `${DEFAULT_SITE_URL}/branding/logo-light.png`, width: 512, height: 512 } },
          image: social ? `${DEFAULT_SITE_URL}${social.src}` : `${DEFAULT_SITE_URL}/ssk-ai/opengraph-image`,
          mainEntityOfPage: { "@type": "WebPage", "@id": `${DEFAULT_SITE_URL}${NOVEMBER_PATH}` },
          url: `${DEFAULT_SITE_URL}${NOVEMBER_PATH}`,
          inLanguage: "en-US",
          isPartOf: { "@type": "CreativeWorkSeries", name: "SSK AI Hub — Monthly Reviews", url: `${DEFAULT_SITE_URL}${MONTHLY_PATH}` },
        }}
      />
      <article>
        <header className="section section--tight">
          <div className="container ssk-issue-hero">
            <nav aria-label="Breadcrumb" className="ssk-kicker">
              <Link href={SSK_AI_HUB.path}>{SSK_AI_HUB.name}</Link>
              <span aria-hidden="true"> · </span>
              <Link href={MONTHLY_PATH}>Monthly Reviews</Link>
              <span aria-hidden="true"> · </span>
              <time dateTime="2026-12-01">December 1, 2026</time>
            </nav>
            <h1 className="page-title ssk-issue-h1">{heading}</h1>
            <p className="ssk-edition-rule">
              <span>Vol. 1</span>
              <span aria-hidden="true">·</span>
              <span>Month in Review</span>
              <span aria-hidden="true">·</span>
              <span>Covering November 1–30, 2026</span>
              <span aria-hidden="true">·</span>
              <span>
                Review {position} of {archive.length} in the archive
              </span>
            </p>
            <p className="ssk-issue-theme">Choose by results, not hype.</p>
            <div className="ssk-review__actions ssk-month-quick">
              <a className="button button--primary" href="#replay">
                Jump to the interactive replay <span aria-hidden="true">↓</span>
              </a>
              <Link className="button button--secondary" href={FINDER_PATH}>
                Try the AI Model Finder
              </Link>
              <a className="inline-link" href="#developments">
                Read the 10 developments <span aria-hidden="true">↓</span>
              </a>
            </div>
            {hero ? (
              <figure className="ssk-figure ssk-figure--photo ssk-month-hero">
                <Image
                  src={hero.src}
                  alt={hero.alt}
                  width={hero.width}
                  height={hero.height}
                  sizes="(max-width: 1100px) 100vw, 1100px"
                  preload
                  loading="eager"
                  fetchPriority="high"
                  className="ssk-amie__image"
                />
              </figure>
            ) : null}
            <ul className="ssk-glance ssk-glance--four" aria-label="November at a glance">
              {NOVEMBER_STATS.map((stat) => (
                <li key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </header>

        {overview ? (
          <section className="section section--tight" aria-labelledby="november-overview">
            <div className="container ssk-issue-hero">
              <h2 id="november-overview" className="section-title">
                November at a glance
              </h2>
              <figure className="ssk-figure ssk-figure--photo">
                <Image
                  src={overview.src}
                  alt={overview.alt}
                  width={overview.width}
                  height={overview.height}
                  sizes="(max-width: 1100px) 100vw, 1100px"
                  className="ssk-amie__image"
                />
                <figcaption>
                  Editorial grouping, not a ranking or benchmark. The 30 calendar entries and the replay&rsquo;s 45 events
                  are separate measures; the article below is the full text version of this graphic.
                </figcaption>
              </figure>
            </div>
          </section>
        ) : null}

        <section className="section section--tight" aria-label="November 2026 review">
          <div className="container">
            <NovemberEditorial
              actions={
                <div className="ssk-review__actions">
                  <a className="button button--primary" href="#replay">
                    Explore the November replay
                  </a>
                  <Link className="button button--secondary" href={FINDER_PATH}>
                    Find a model, estimate costs and check retirements
                  </Link>
                </div>
              }
            />
          </div>
        </section>

        <section id="replay" className="section section--tight ssk-month-replay" aria-labelledby="replay-title">
          <div className="container ssk-experience__intro">
            <h2 id="replay-title" className="section-title">
              Replay November day by day
            </h2>
            <p>November 1–30, 2026 · Interactive replay, price board and quiz.</p>
          </div>
          <StandaloneExperience html={readReplayHtml()} title="November 2026 AI interactive replay" />
        </section>

        <section className="section section--tight ssk-experience__cta">
          <div className="container">
            <h2>Which of these new models should you use?</h2>
            <Link className="button button--primary" href={FINDER_PATH}>
              Try the AI Model Finder <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section className="section section--tight" aria-labelledby="november-weeks">
          <div className="container">
            <span className="eyebrow">The full record</span>
            <h2 id="november-weeks" className="section-title">
              Explore November week by week
            </h2>
            <div className="ssk-edition-grid">
              {weeklies.map((issue) => (
                <EditionCard key={issue.slug} issue={issue} />
              ))}
            </div>
            {older ? (
              <nav className="ssk-month-pager" aria-label="More monthly reviews">
                <Link className="inline-link" href={older.path}>
                  <span aria-hidden="true">←</span> Previous month in review: {older.title}
                </Link>
              </nav>
            ) : null}
            <LinkedInSubscribe />
            <p className="ssk-back">
              <Link className="inline-link" href={MONTHLY_PATH}>
                Back to all Monthly Reviews <span aria-hidden="true">→</span>
              </Link>
              <span aria-hidden="true"> · </span>
              <Link className="inline-link" href={TECH_NEWS.path}>
                Weekly editions on {TECH_NEWS.name} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </section>
      </article>
    </main>
  );
}
