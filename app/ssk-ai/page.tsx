import type { Metadata } from "next";

import { JsonLd } from "@/components/json-ld";
import { SskAiHubLanding } from "@/components/ssk-ai/hub-landing";
import {
  buildSskAiLandingJsonLd,
  buildSskAiLandingMetadata,
  getWeeklyIssues,
  getTechContentArticlesByDate,
} from "@/lib/ssk-ai";
import { getMonthlyArchive } from "@/lib/ssk-ai/monthly/archive";

export const metadata: Metadata = buildSskAiLandingMetadata();

export default function SskAiHubPage() {
  return (
    <>
      <JsonLd data={buildSskAiLandingJsonLd()} />
      <SskAiHubLanding issues={getWeeklyIssues()}
        monthlyCount={getMonthlyArchive().length} articles={getTechContentArticlesByDate()} />
    </>
  );
}
