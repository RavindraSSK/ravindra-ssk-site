import Link from "next/link";

import { HubIndexHead, HubItem, HubSubscribe } from "@/components/ssk-ai/hub-index";
import { SSK_AI_HUB, TECH_CONTENT, type TechContentArticle } from "@/lib/ssk-ai";

const articlePath = (article: TechContentArticle) => `${TECH_CONTENT.path}/${article.slug}`;

/** "Research note · GeoAI · 4 min read"; the hub's own name is not a topic, so it is left out. */
const articleLabel = (article: TechContentArticle) =>
  [article.kind, article.topic, article.meta].filter((part) => !part.startsWith(SSK_AI_HUB.name)).join(" · ");

function ArticleImage({ article, eager = false }: { article: TechContentArticle; eager?: boolean }) {
  return (
    // The covers are already sized .webp files, so they skip the image optimizer.
    // The title link carries the name, so the picture has no text of its own.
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

export function TechContentIndex({ articles }: { articles: readonly TechContentArticle[] }) {
  const lead = articles.find((article) => article.featured) ?? articles[0];
  const rest = articles.filter((article) => article !== lead);

  return (
    <main id="main-content" className="page-shell ssk-page hub-index">
      <HubIndexHead
        title={TECH_CONTENT.name}
        tagline="Career guides, tutorials and research notes that stay useful"
        search={{ section: "tech-content", label: "Search Tech Content" }}
      />

      {lead ? (
        <section className="hub-lead" aria-labelledby="ssk-content-lead">
          <div className="container hub-lead__grid hub-lead__grid--split">
            <Link className="hub-lead__media" href={articlePath(lead)} aria-hidden="true" tabIndex={-1}>
              <ArticleImage article={lead} eager />
            </Link>
            <div>
              <p className="hub-lead__edition">
                <strong>{lead.kind}</strong> <span>{lead.meta}</span>
              </p>
              <h2 id="ssk-content-lead" className="hub-lead__title">
                <Link href={articlePath(lead)}>{lead.cardTitle}</Link>
              </h2>
              <p className="hub-lead__theme">{lead.cardCopy}</p>
              <Link className="hub-button" href={articlePath(lead)}>
                {lead.action}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="hub-index__section" aria-labelledby="ssk-content-all">
        <div className="container">
          <h2 id="ssk-content-all" className="hub-heading">
            More articles
          </h2>
          <ul className="hub-items hub-items--first list-reset">
            {rest.map((article) => (
              <HubItem
                key={article.slug}
                href={articlePath(article)}
                title={article.cardTitle}
                label={articleLabel(article)}
                summary={article.cardCopy}
                media={<ArticleImage article={article} />}
              />
            ))}
          </ul>
        </div>
      </section>
      <HubSubscribe />
    </main>
  );
}
