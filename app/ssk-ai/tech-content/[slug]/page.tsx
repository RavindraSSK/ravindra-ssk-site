import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/json-ld";
import { ContinueReading } from "@/components/reader/continue-reading";
import { ReaderFeedback } from "@/components/reader/reader-feedback";
import { ShareBar } from "@/components/reader/share-bar";
import { StaticPage } from "@/components/static-page";
import { getArticleNeighbours, getKeepReadingForArticle } from "@/lib/reader";
import { buildPageMetadata } from "@/lib/content";
import { buildTechContentArticleJsonLd, getTechContentArticle, techContentArticles, TECH_CONTENT } from "@/lib/ssk-ai";
import type { SiteContentKey } from "@/lib/site-content";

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

  return (
    <>
      <JsonLd data={buildTechContentArticleJsonLd(article)} />
      <StaticPage
        page={article.slug as SiteContentKey}
        after={
          <section className="section section--tight reader-tail">
            <div className="container ssk-measure">
              <ReaderFeedback path={`${TECH_CONTENT.path}/${article.slug}`} noun="guide" />
              <ShareBar path={`${TECH_CONTENT.path}/${article.slug}`} title={article.title} />
              <ContinueReading
                seriesLabel="guide"
                {...getArticleNeighbours(article)}
                more={getKeepReadingForArticle(article)}
              />
            </div>
          </section>
        }
      />
    </>
  );
}
