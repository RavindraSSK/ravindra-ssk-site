import type { Metadata } from "next";

import { JsonLd } from "@/components/json-ld";
import { TechNewsDesk } from "@/components/ssk-ai/news-desk";
import {
  buildSectionMetadata,
  buildTechNewsJsonLd,
  getCurrentMonthPlan,
  getWeeklyIssues,
  TECH_NEWS,
} from "@/lib/ssk-ai";
import { buildCalendarRange, defaultMonthIndex, defaultSelectedDate } from "@/lib/ssk-ai/calendar";
import { getMonthlyArchive } from "@/lib/ssk-ai/monthly/archive";

export const metadata: Metadata = buildSectionMetadata(TECH_NEWS);

export default function TechNewsPage() {
  // The desk, calendar and plan are weekly-only; monthly reviews have their own archive.
  // Days outside a published weekly window show no edition rather than a monthly recap.
  const issues = getWeeklyIssues();
  const months = buildCalendarRange(issues, TECH_NEWS.path, new Set(getMonthlyArchive().map(({ month }) => month)));

  return (
    <>
      <JsonLd data={buildTechNewsJsonLd()} />
      <TechNewsDesk
        issues={issues}
        plan={getCurrentMonthPlan()}
        calendar={{
          months,
          initialIndex: defaultMonthIndex(months, issues),
          initialSelected: defaultSelectedDate(months),
        }}
      />
    </>
  );
}
