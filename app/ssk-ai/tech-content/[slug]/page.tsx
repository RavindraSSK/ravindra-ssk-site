import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/json-ld";
import { CopyCode } from "@/components/ssk-ai/copy-code";
import { ReadingEnd } from "@/components/ssk-ai/reading-end";
import { ReadingFrame } from "@/components/ssk-ai/reading-frame";
import { getArticleNeighbours, getKeepReadingForArticle } from "@/lib/reader";
import { buildPageMetadata } from "@/lib/content";
import { buildTechContentArticleJsonLd, getTechContentArticle, techContentArticles, TECH_CONTENT } from "@/lib/ssk-ai";
import { readArticle } from "@/lib/ssk-ai/article";

export const dynamicParams = false;

export function generateStaticParams() {
  return techContentArticles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getTechContentArticle(slug);
  if (!article) return {};

  return buildPageMetadata(article, `${TECH_CONTENT.path}/${article.slug}`);
}

export default async function TechContentArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getTechContentArticle(slug);
  if (!article) notFound();

  const { title, dek, meta, topics, facts, contents, body, download } = readArticle(article.slug);
  const month = new Date(`${article.datePublished}T00:00:00Z`).toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  const dated = meta.some((text) => /\d{4}/.test(text));
  const path = `${TECH_CONTENT.path}/${article.slug}`;

  return (
    <>
      <JsonLd data={buildTechContentArticleJsonLd(article)} />
      <ReadingFrame
        section={TECH_CONTENT}
        title={title}
        meta={[...meta, ...(dated ? [] : [`Published: ${month}`]), "By Ravindra SSK"]}
        theme={dek}
        figure={
          <dl className="hub-facts" aria-label="Article overview">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div>
              <dt>Topics</dt>
              <dd>{topics.join(", ")}</dd>
            </div>
          </dl>
        }
        actions={
          download ? (
            <a className="hub-button" href={`#${download}`}>
              Get the PDF report
            </a>
          ) : null
        }
        contents={{ items: contents, heading: "On this page", unit: "sections" }}
        end={
          <ReadingEnd
            path={path}
            title={article.title}
            noun="guide"
            {...getArticleNeighbours(article)}
            more={getKeepReadingForArticle(article)}
            heading="Continue reading"
            back={[{ href: TECH_CONTENT.path, label: `Back to ${TECH_CONTENT.name}` }]}
          />
        }
      >
        <div className="hub-article" dangerouslySetInnerHTML={{ __html: body }} />
        <CopyCode />
      </ReadingFrame>
    </>
  );
}
