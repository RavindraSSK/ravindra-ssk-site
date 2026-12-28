import Image from "next/image";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { MonthWeeks } from "@/components/ssk-ai/month-weeks";
import { statsLine } from "@/components/ssk-ai/monthly-capsule";
import { NovemberEditorial } from "@/components/ssk-ai/monthly-editorial";
import { ReadingEnd } from "@/components/ssk-ai/reading-end";
import { ReadingFrame } from "@/components/ssk-ai/reading-frame";
import { StandaloneExperience } from "@/components/ssk-ai/standalone-experience";
import { personSchema } from "@/lib/content";
import { getReviewNeighbours } from "@/lib/reader";
import { TECH_NEWS } from "@/lib/ssk-ai";
import { developmentAnchor } from "@/lib/ssk-ai/anchors";
import { availableArt, getMonthlyArchive, NOVEMBER_ART, NOVEMBER_STATS } from "@/lib/ssk-ai/monthly/archive";
import { beyondModels, novemberClosing, novemberIntro, novemberStories, novemberTitle } from "@/lib/ssk-ai/monthly/november-2026";
import { minutesOf, type ContentsItem } from "@/lib/ssk-ai/reading";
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

const CONTENTS: ContentsItem[] = [
  ...novemberStories.map(({ title: name }, index) => ({ id: developmentAnchor(name), title: name, number: index + 1 })),
  { id: "beyond-the-models", title: "Beyond the models" },
  { id: "make-december-practical", title: "Make December more practical" },
  { id: "replay", title: "Replay November day by day" },
];

const minutes = minutesOf(
  novemberIntro,
  [...novemberStories, ...beyondModels].map(({ title: name, body, action }) => [name, body, action]),
  novemberClosing,
);

export default function NovemberReviewPage() {
  const archive = getMonthlyArchive();
  const position = archive.length - archive.findIndex((entry) => entry.month === "2026-11");

  return (
    <>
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
      <ReadingFrame
        section={{ name: "Monthly Reviews", path: MONTHLY_PATH }}
        date={{ iso: "2026-12-01", label: "December 1, 2026" }}
        title={heading}
        meta={[
          "Vol. 1, Month in Review",
          "November 1–30, 2026",
          `${minutes}\u00a0min\u00a0read`,
          `Review ${position} of ${archive.length} in the archive`,
        ]}
        theme="Choose by results, not hype."
        figure={
          hero ? (
            <figure className="ssk-figure">
              <Image
                src={hero.src}
                alt={hero.alt}
                width={hero.width}
                height={hero.height}
                sizes="(max-width: 1099px) 100vw, 690px"
                preload
                loading="eager"
                fetchPriority="high"
                className="ssk-amie__image"
              />
            </figure>
          ) : null
        }
        covers={{ month: "2026-11" }}
        actions={
          <>
            <a className="hub-button" href="#replay">
              Jump to the interactive replay
            </a>
            <Link className="hub-cover__link" href={FINDER_PATH}>
              Try the AI Model Finder
            </Link>
            <a className="hub-cover__link" href="#developments">
              Read the 10 developments
            </a>
          </>
        }
        contents={{ items: CONTENTS, heading: "In this review", note: statsLine(NOVEMBER_STATS), unit: "developments" }}
        after={
          <div className="hub-replay">
            <section id="replay" aria-labelledby="replay-title">
              <div className="container">
                <h2 id="replay-title">Replay November day by day</h2>
                <p>November 1–30, 2026 · Interactive replay, price board and quiz.</p>
              </div>
              <StandaloneExperience html={readReplayHtml()} title="November 2026 AI interactive replay" />
            </section>
            <section className="container hub-replay__next" aria-labelledby="november-finder">
              <h2 id="november-finder">Which of these new models should you use?</h2>
              <Link className="hub-button" href={FINDER_PATH}>
                Try the AI Model Finder
              </Link>
            </section>
          </div>
        }
        end={
          <ReadingEnd
            path={NOVEMBER_PATH}
            title={heading}
            noun="review"
            {...getReviewNeighbours("2026-11")}
            back={[
              { href: MONTHLY_PATH, label: "Back to all Monthly Reviews" },
              { href: TECH_NEWS.path, label: `Weekly editions on ${TECH_NEWS.name}` },
            ]}
          >
            <MonthWeeks id="november-weeks" month="2026-11" name="November" />
          </ReadingEnd>
        }
      >
        {overview ? (
          <section className="hub-part" aria-labelledby="november-overview">
            <h2 id="november-overview">November at a glance</h2>
            <figure className="ssk-figure">
              <Image
                src={overview.src}
                alt={overview.alt}
                width={overview.width}
                height={overview.height}
                sizes="(max-width: 1099px) 100vw, 816px"
                className="ssk-amie__image"
              />
              <figcaption>
                Editorial grouping, not a ranking or benchmark. The 30 calendar entries and the replay&rsquo;s 45 events
                are separate measures; the article below is the full text version of this graphic.
              </figcaption>
            </figure>
          </section>
        ) : null}
        <NovemberEditorial
          actions={
            <p className="hub-actions">
              <a className="hub-button" href="#replay">
                Explore the November replay
              </a>
              <Link className="hub-button hub-button--quiet" href={FINDER_PATH}>
                Find a model, estimate costs and check retirements
              </Link>
            </p>
          }
        />
      </ReadingFrame>
    </>
  );
}
