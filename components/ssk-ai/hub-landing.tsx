import Link from "next/link";

import { HubExplorer } from "@/components/ssk-ai/hub-explorer";
import { ReaderLibrary } from "@/components/ssk-ai/reader-library";
import { LeadEdition } from "@/components/ssk-ai/hub-lead";
import { HubSearchBoot } from "@/components/ssk-ai/hub-search-boot";
import { HubAbout } from "@/components/ssk-ai/hub-section-page";
import { TraceBranch, TraceSplit } from "@/components/ssk-ai/hub-trace";
import { displayTitle, type HubEntry, type HubFacets, type HubSectionId } from "@/lib/hub-search";
import { getIssuePath, SSK_AI_HUB, type SskAiIssue } from "@/lib/ssk-ai";
import { HUB_SECTIONS } from "@/lib/ssk-ai/hub-sections";

export type HubSectionSummary = { count: number; newest: { title: string; href: string } | null };

function SectionList({ sections }: { sections: Record<HubSectionId, HubSectionSummary> }) {
  return (
    <section className="hub-sections hub-field" aria-labelledby="ssk-folders-title">
      <div className="container">
        <div className="hub-sections__head">
          <TraceSplit />
          <h2 id="ssk-folders-title" className="hub-heading">
            Browse by section
          </h2>
        </div>
        <ul className="list-reset">
          {HUB_SECTIONS.map(({ id, name, path, about, unit, pick }, lane) => {
            const { count, newest } = sections[id];
            return (
              <li key={id} className="hub-section">
                <TraceBranch lane={lane} />
                <h3 className="hub-section__name">
                  <Link href={path}>{name}</Link>
                </h3>
                <div className="hub-section__text">
                  <p>{about}</p>
                  <p>
                    {newest ? <>{pick}: <Link href={newest.href}>{displayTitle(newest.title)}</Link></> : "First episode in preparation."}
                  </p>
                </div>
                <p className="hub-section__count">
                  <strong>{count}</strong> {unit[count === 1 ? 0 : 1]}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function SskAiHubLanding({
  latest,
  initial,
  facets,
  total,
  sections,
}: {
  /** The newest weekly edition. */
  latest?: SskAiIssue;
  /** The newest stories before the latest edition, rendered on the server. */
  initial: readonly HubEntry[];
  facets: HubFacets;
  total: number;
  sections: Record<HubSectionId, HubSectionSummary>;
}) {
  return (
    <main id="main-content" className="page-shell ssk-page hub-page hub-home">
      <HubSearchBoot />
      <HubExplorer
        initial={initial}
        facets={facets}
        total={total}
        leadPath={latest ? getIssuePath(latest) : undefined}
        masthead={
          <div className="hub-masthead">
            {/* The owner's logo file as it is: no optimizer, no recoloring. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="hub-masthead__logo" src="/ssk-ai/2026-12-22/ssk-logo.png" alt="" width={200} height={200} fetchPriority="low" />
            <h1 className="hub-masthead__title">
              {SSK_AI_HUB.name}
              <span className="hub-masthead__tm" aria-hidden="true">
                ™
              </span>
            </h1>
            <p className="hub-masthead__tagline">{SSK_AI_HUB.tagline}</p>
          </div>
        }
        lead={latest ? <LeadEdition issue={latest} titleId="ssk-hub-front" /> : null}
      />
      <ReaderLibrary />
      <SectionList sections={sections} />
      <HubAbout />
    </main>
  );
}
