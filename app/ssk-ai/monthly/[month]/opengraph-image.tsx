import { notFound } from "next/navigation";

import { ISSUE_OG_SIZE, renderIssueOgImage } from "@/components/ssk-ai/issue-og-image";
import { getMonthKey, getMonthlyIssueByMonth, getMonthlyIssues } from "@/lib/ssk-ai";

export const alt = "SSK AI Hub monthly review";
export const size = ISSUE_OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getMonthlyIssues().map((issue) => ({ month: getMonthKey(issue) }));
}

export default async function MonthlyReviewOpenGraphImage({ params }: { params: Promise<{ month: string }> }) {
  const { month } = await params;
  const issue = getMonthlyIssueByMonth(month);
  if (!issue) notFound();
  return renderIssueOgImage(issue);
}
