import Link from "next/link";

import { HubExplorer } from "@/components/ssk-ai/hub-explorer";
import { LeadEdition } from "@/components/ssk-ai/hub-lead";
import { HubSearchBoot } from "@/components/ssk-ai/hub-search-boot";
import { HubAbout } from "@/components/ssk-ai/hub-section-page";
import { displayTitle, type HubEntry, type HubFacets, type HubSectionId } from "@/lib/hub-search";
import { getIssuePath, SSK_AI_HUB, type SskAiIssue } from "@/lib/ssk-ai";
import { HUB_SECTIONS } from "@/lib/ssk-ai/hub-sections";

export type HubSectionSummary = { count: number; newest: { title: string; href: string } };

/** The wire each section hangs on, by its x in the drawing: the lower the section, the closer to the trunk. */
const LANES = [50, 36, 22, 8] as const;
const TRUNK = LANES[LANES.length - 1];
/** Height of the part where the trunk splits. */
const SPLIT = 44;

/** A lane is a neutral wire until its section sets `--lane-n` (ssk-hub.css). */
const laneColor = (lane: number) => `var(--lane-${lane}, var(--wire))`;

function Lane({ lane, stroke = laneColor(lane) }: { lane: number; stroke?: string }) {
  // One unit over at each end, so two pieces of a wire always meet.
  return <line y1="-1" y2="100%" stroke={stroke} style={{ transform: `translateX(calc(${LANES[lane]} * var(--u)))` }} />;
}

/** One trace comes in from the top edge and splits into a wire per section, at the angle of the logo's hexagon. */
function TraceSplit() {
  const ends = LANES.map((x, lane) => {
    const start = lane * 9;
    return x === TRUNK ? `M${x} 0V${SPLIT}` : `M${TRUNK} ${start}L${x} ${start + (x - TRUNK) * 0.577}V${SPLIT}`;
  });
  return (
    <>
      <svg className="hub-trace hub-trace--run hub-trace--trunk" aria-hidden="true" focusable="false">
        <Lane lane={LANES.length - 1} stroke="var(--wire)" />
      </svg>
      <svg className="hub-trace hub-trace--split" viewBox={`0 0 104 ${SPLIT}`} aria-hidden="true" focusable="false">
        {ends.map((d) => (
          <path key={d} d={d} stroke="var(--wire)" />
        ))}
        {ends.map((d, lane) => (
          // The lit wire is drawn again from the top, over the ones that share the trunk with it.
          <path key={d} d={`M${TRUNK} 0V${lane * 9}${d}`} stroke={`var(--lane-${lane}, transparent)`} />
        ))}
      </svg>
    </>
  );
}

/** This section's branch and ring, and the wires that run on to the sections below. */
function TraceBranch({ lane }: { lane: number }) {
  const x = LANES[lane];
  return (
    <>
      <svg className="hub-trace hub-trace--run hub-trace--in" aria-hidden="true" focusable="false">
        <Lane lane={lane} />
      </svg>
      <svg className="hub-trace hub-trace--run" aria-hidden="true" focusable="false">
        {LANES.map((_, other) => (other > lane ? <Lane key={other} lane={other} /> : null))}
      </svg>
      <svg className="hub-trace hub-trace--branch" viewBox="0 0 104 36" aria-hidden="true" focusable="false">
        <path d={`M${x} 0V12.2L${x + 24} 26H82`} stroke={laneColor(lane)} />
        <circle cx="92" cy="26" r="10" />
      </svg>
    </>
  );
}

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
                    {pick}: <Link href={newest.href}>{displayTitle(newest.title)}</Link>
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
      <SectionList sections={sections} />
      <HubAbout />
    </main>
  );
}
