import type { Metadata } from "next";

import { JsonLd } from "@/components/json-ld";
import { SskAiHubLanding, type HubSectionSummary } from "@/components/ssk-ai/hub-landing";
import { earlierStories, type HubSectionId } from "@/lib/hub-search";
import {
  buildSskAiLandingJsonLd,
  buildSskAiLandingMetadata,
  getIssuePath,
  getTechContentArticlesByDate,
  getWeeklyIssues,
  TECH_CONTENT,
} from "@/lib/ssk-ai";
import { getHubFacets, getHubIndex } from "@/lib/ssk-ai/hub-index";
import { getMonthlyArchive } from "@/lib/ssk-ai/monthly/archive";
import { getBroadcastEpisodes, episodePath } from "@/lib/ssk-ai/broadcast/episodes";
import { FINDER_PATH } from "@/lib/ssk-ai/standalone-pages";

export const metadata: Metadata = buildSskAiLandingMetadata();

const FIRST_ROWS = 12;

export default function SskAiHubPage() {
  const editions = getWeeklyIssues();
  const articles = getTechContentArticlesByDate();
  const reviews = getMonthlyArchive();
  const earlier = earlierStories(getHubIndex(), getIssuePath(editions[0]));

  const broadcasts = getBroadcastEpisodes();
  const sections: Record<HubSectionId, HubSectionSummary> = {
    "tech-news": { count: editions.length, newest: { title: editions[0].cardTitle, href: getIssuePath(editions[0]) } },
    "tech-content": {
      count: articles.length,
      newest: { title: articles[0].cardTitle, href: `${TECH_CONTENT.path}/${articles[0].slug}` },
    },
    monthly: { count: reviews.length, newest: { title: reviews[0].title, href: reviews[0].path } },
    broadcast: { count: broadcasts.length, newest: broadcasts[0] ? { title: broadcasts[0].title, href: episodePath(broadcasts[0].slug) } : null },
    tools: { count: 1, newest: { title: "AI Model Finder", href: FINDER_PATH } },
  };

  return (
    <>
      <JsonLd data={buildSskAiLandingJsonLd()} />
      <SskAiHubLanding
        latest={editions[0]}
        // Keywords only matter to the search, which loads its own copy.
        initial={earlier.slice(0, FIRST_ROWS).map((entry) => ({ ...entry, keywords: "" }))}
        facets={getHubFacets()}
        total={earlier.length}
        sections={sections}
      />
    </>
  );
}
