import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { getIssuesByKind, getIssuePath } from "@/lib/ssk-ai";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { MONTHLY_PATH, NOVEMBER_PATH, FINDER_PATH, experienceMetadata } from "@/lib/ssk-ai/standalone-pages";
import { novemberTitle, novemberIntro, novemberStories, beyondModels, novemberClosing } from "@/lib/ssk-ai/monthly/november-2026";

const description = "Explore SSK AI Hub monthly AI reviews, the November 2026 interactive replay, and the AI Model Finder.";
export const metadata = experienceMetadata(MONTHLY_PATH, "Monthly AI Reviews | SSK AI Hub", description);

function Story({ title, body, action, sources }: { title: string; body: string; action: string; sources: readonly (readonly [string, string])[] }) {
  return (
    <section className="ssk-review__story">
      <h3>{title}</h3>
      <p className="ssk-review__story-body">{body}</p>
      <p className="ssk-review__action">{action}</p>
      <p className="ssk-review__sources">
        <span className="ssk-review__sources-label">Source{sources.length > 1 ? "s" : ""}</span>
        {sources.map(([label, href]) => (
          <a className="inline-link" href={href} key={href} target="_blank" rel="noopener noreferrer">
            {label}
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </p>
    </section>
  );
}

export default function MonthlyReviewsPage() {
  const older = getIssuesByKind("monthly").filter((issue) => issue.edition.periodEnd < "2026-11-01");
  return (
    <main id="main-content" className="page-shell ssk-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Monthly AI Reviews",
          description,
          url: `${DEFAULT_SITE_URL}${MONTHLY_PATH}`,
          hasPart: [{ "@type": "Article", name: novemberTitle, url: `${DEFAULT_SITE_URL}${NOVEMBER_PATH}` }],
        }}
      />
      <section className="section section--tight">
        <div className="container">
          <Link className="inline-link ssk-review__back" href="/ssk-ai">
            <span aria-hidden="true">←</span> SSK AI Hub
          </Link>
          <h1 className="page-title">Monthly Reviews</h1>
          <p className="page-copy ssk-review__lede">The month in AI, with practical takeaways and interactive editions.</p>

          <article className="ssk-review__article">
            <h2 className="ssk-review__title">November 2026: {novemberTitle}</h2>
            <p className="ssk-review__meta">4 weekly editions · 30 calendar story entries · 26 distinct weekly stories · 10 selected developments</p>
            {novemberIntro.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="ssk-review__actions">
              <Link className="button button--primary" href={NOVEMBER_PATH}>Replay November</Link>
              <Link className="button button--secondary" href={FINDER_PATH}>Find my AI model</Link>
            </div>

            <h2 className="ssk-review__heading">10 developments worth your attention</h2>
            {novemberStories.map((story, i) => (
              <Story key={story.title} {...story} title={`${i + 1}. ${story.title}`} />
            ))}

            <h2 className="ssk-review__heading">Beyond the models</h2>
            {beyondModels.map((story) => (
              <Story key={story.title} {...story} />
            ))}

            <h2 className="ssk-review__heading">Make December more practical</h2>
            <p>{novemberClosing}</p>
            <div className="ssk-review__actions">
              <Link className="button button--primary" href={NOVEMBER_PATH}>Explore the November replay</Link>
              <Link className="button button--secondary" href={FINDER_PATH}>Find a model, estimate costs and check retirements</Link>
            </div>
          </article>

          <section className="ssk-review__article" aria-labelledby="earlier-reviews">
            <h2 id="earlier-reviews" className="ssk-review__title">Earlier monthly reviews</h2>
            <ul className="ssk-review__earlier">
              {older.map((issue) => (
                <li key={issue.slug}>
                  <Link className="inline-link" href={getIssuePath(issue)}>{issue.cardTitle}</Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>
    </main>
  );
}
