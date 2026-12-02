import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/json-ld";
import { SskAiIssuePage } from "@/components/ssk-ai/issue-page";
import {
  buildSskAiArticleJsonLd,
  buildSskAiIssueMetadata,
  getIssueBySlug,
  getWeeklyIssues,
} from "@/lib/ssk-ai";

export const dynamicParams = false;

/**
 * Weekly editions only. Monthly reviews moved to /ssk-ai/monthly/YYYY-MM and their old
 * Tech News URLs are permanently redirected in next.config.js.
 */
export function generateStaticParams() {
  return getWeeklyIssues().map((issue) => ({ slug: issue.slug }));
}

function getWeeklyIssueBySlug(slug: string) {
  const issue = getIssueBySlug(slug);
  return issue?.edition.kind === "weekly" ? issue : undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const issue = getWeeklyIssueBySlug(slug);
  if (!issue) return {};
  return buildSskAiIssueMetadata(issue);
}

export default async function SskAiIssueRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const issue = getWeeklyIssueBySlug(slug);
  if (!issue) notFound();

  return (
    <>
      <JsonLd data={buildSskAiArticleJsonLd(issue)} />
      <SskAiIssuePage issue={issue} />
    </>
  );
}
