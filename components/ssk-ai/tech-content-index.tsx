import { LeadItem } from "@/components/ssk-ai/hub-lead";
import { HubAbout, HubItem, HubListHead, HubOpening } from "@/components/ssk-ai/hub-section-page";
import Link from "next/link";

import { TECH_CONTENT, type TechContentArticle } from "@/lib/ssk-ai";
import { monthName } from "@/lib/ssk-ai/schedule";

/** These covers are pre-sized .webp files, served as they are: the image optimizer would only add a step. */
function Cover({ article, eager = false }: { article: TechContentArticle; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={article.image.src}
      alt=""
      width={article.image.width}
      height={article.image.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : undefined}
    />
  );
}

/** "Nov 2025", then the reading time when the article states one. */
function articleDetails({ datePublished, meta }: TechContentArticle) {
  const [year, month] = datePublished.split("-").map(Number);
  return [`${monthName(month).slice(0, 3)} ${year}`, ...(/\bmin\b/.test(meta) ? [meta] : [])];
}

export function TechContentIndex({ articles }: { articles: readonly TechContentArticle[] }) {
  const lead = articles.find((article) => article.featured) ?? articles[0];
  const others = articles.filter((article) => article !== lead);
  const leadHref = `${TECH_CONTENT.path}/${lead.slug}`;

  return (
    <main id="main-content" className="page-shell ssk-page hub-page">
      <HubOpening title={TECH_CONTENT.name} line={TECH_CONTENT.tagline} count={`${articles.length} articles`} />

      <LeadItem
        titleId="ssk-content-lead"
        href={leadHref}
        media={<Cover article={lead} eager />}
        label="Featured guide"
        detail={lead.meta}
        title={lead.cardTitle}
        action={
          <Link className="hub-button" href={leadHref}>
            {lead.action}
          </Link>
        }
      >
        <p className="hub-lead__summary">{lead.cardCopy}</p>
        <dl className="hub-facts">
          {lead.facts
            // The label above the title already says what type it is.
            .filter(({ label }) => label !== "Type")
            .map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
      </LeadItem>

      <section className="hub-stories" aria-labelledby="ssk-content-all">
        <div className="container">
          <HubListHead id="ssk-content-all" search="tech-content" title="More articles" status={`${others.length} articles, newest first`} />
          <ul className="hub-rows list-reset">
            {others.map((article) => (
              <HubItem
                key={article.slug}
                href={`${TECH_CONTENT.path}/${article.slug}`}
                media={<Cover article={article} />}
                title={article.cardTitle}
                summary={article.cardCopy}
                strong={article.kind}
                details={articleDetails(article)}
              />
            ))}
          </ul>
        </div>
      </section>
      <HubAbout />
    </main>
  );
}
