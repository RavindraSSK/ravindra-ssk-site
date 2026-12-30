import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BroadcastPlayer } from "@/components/ssk-ai/broadcast-player";
import styles from "@/components/ssk-ai/broadcast-player.module.css";
import { HubAbout, HubOpening } from "@/components/ssk-ai/hub-section-page";
import { getIssuePath, getWeeklyIssues } from "@/lib/ssk-ai";
import { broadcastPath, buildBulletin } from "@/lib/ssk-ai/broadcast";
import { experienceMetadata } from "@/lib/ssk-ai/standalone-pages";

const editions = () => getWeeklyIssues().filter((issue) => (issue.stories?.length ?? 0) + (issue.briefs?.items.length ?? 0) > 0);
export const dynamicParams = false;
export const generateStaticParams = () => editions().map((issue) => ({ slug: issue.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const issue = editions().find((entry) => entry.slug === slug);
  if (!issue) return {};
  return {
    ...experienceMetadata(broadcastPath(slug), `Listen to Tech News — ${issue.edition.periodLabel} | SSK AI Hub`, "Listen to the published weekly AI news edition in headline, quick briefing or detailed news format."),
    // This listening view republishes the editorial text; let the source article be indexed.
    robots: { index: false, follow: true },
  };
}

export default async function BroadcastPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = editions();
  const issue = all.find((entry) => entry.slug === slug);
  if (!issue) notFound();
  return (
    <main id="main-content" className="page-shell ssk-page hub-page">
      <HubOpening title="Listen to Tech News" line="The published weekly edition, read aloud." count={issue.edition.periodLabel} />
      <div className="container">
        <BroadcastPlayer bulletin={buildBulletin(issue, getIssuePath(issue))} />
        <details className={styles.editions}>
          <summary>Listen to another weekly edition</summary>
          <ol className="list-reset">
            {all.filter((entry) => entry.slug !== slug).map((entry) => <li key={entry.slug}><Link href={broadcastPath(entry.slug)} prefetch={false}>{entry.edition.periodLabel} — Weekly No. {entry.edition.number}</Link></li>)}
          </ol>
        </details>
        <p className="hub-after"><Link href="/ssk-ai/tech-news">Back to Tech News archive</Link></p>
      </div>
      <HubAbout />
    </main>
  );
}
