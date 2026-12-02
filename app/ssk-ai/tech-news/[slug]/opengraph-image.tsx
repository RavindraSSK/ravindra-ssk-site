import { notFound } from "next/navigation";

import { ISSUE_OG_SIZE, renderIssueOgImage } from "@/components/ssk-ai/issue-og-image";
import { getIssueBySlug, getWeeklyIssues } from "@/lib/ssk-ai";

export const alt = "SSK AI issue";
export const size = ISSUE_OG_SIZE;
export const contentType = "image/png";

/**
 * Rendered at build time for every weekly edition, like the edition pages themselves.
 * Monthly reviews moved to /ssk-ai/monthly/YYYY-MM; their old share URLs are
 * redirected permanently in next.config.js.
 */
export function generateStaticParams() {
  return getWeeklyIssues().map((issue) => ({ slug: issue.slug }));
}

export default async function SskAiIssueOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const issue = getIssueBySlug(slug);
  if (!issue || issue.edition.kind !== "weekly") notFound();
  return renderIssueOgImage(issue);
}
