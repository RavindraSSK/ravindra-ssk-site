import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/json-ld";
import { SskAiIssuePage } from "@/components/ssk-ai/issue-page";
import {
  buildSskAiArticleJsonLd,
  buildSskAiIssueMetadata,
  getMonthKey,
  getMonthlyIssueByMonth,
  getMonthlyIssues,
} from "@/lib/ssk-ai";

/**
 * Monthly reviews authored as `SskAiIssue` records (August–October 2026), rendered
 * with the same month-in-review layout they had under Tech News. November 2026 has its
 * own static route (`../2026-11`) and is not generated here.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return getMonthlyIssues().map((issue) => ({ month: getMonthKey(issue) }));
}

export async function generateMetadata({ params }: { params: Promise<{ month: string }> }): Promise<Metadata> {
  const { month } = await params;
  const issue = getMonthlyIssueByMonth(month);
  if (!issue) return {};
  return buildSskAiIssueMetadata(issue);
}

export default async function MonthlyReviewRoute({ params }: { params: Promise<{ month: string }> }) {
  const { month } = await params;
  const issue = getMonthlyIssueByMonth(month);
  if (!issue) notFound();

  return (
    <>
      <JsonLd data={buildSskAiArticleJsonLd(issue)} />
      <SskAiIssuePage issue={issue} />
    </>
  );
}
