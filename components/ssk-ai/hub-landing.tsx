import Image from "next/image";
import Link from "next/link";

import { HubExplorer } from "@/components/ssk-ai/hub-explorer";
import { HubSearchBoot } from "@/components/ssk-ai/hub-search-boot";
import { LinkedInSubscribe } from "@/components/ssk-ai/linkedin-subscribe";
import { displayTitle, type HubEntry, type HubFacets, type HubSectionId } from "@/lib/hub-search";
import { getIssuePath, isEditorialImageAvailable, SSK_AI_HUB, type SskAiIssue } from "@/lib/ssk-ai";
import { HUB_SECTIONS } from "@/lib/ssk-ai/hub-sections";

/** The newest edition (its heading id predates this layout, so old links still land here): its cover beside its contents, every headline a link to that story. */
function LeadEdition({ issue }: { issue: SskAiIssue }) {
  const path = getIssuePath(issue);
  const cover = issue.hero && isEditorialImageAvailable(issue.hero.src) ? issue.hero : null;
  const briefs = issue.briefs?.items.length ?? 0;

  return (
    <section
      className={cover ? "hub-lead" : "hub-lead hub-lead--plain"}
      aria-labelledby="ssk-hub-front"
      data-hub-section="tech-news"
    >
      <div className="container hub-lead__grid">
        <div className="hub-lead__story">
          {cover ? (
            // The title link below goes to the same page, so the picture stays out of the tab order.
            <Link className="hub-lead__media" href={path} aria-hidden="true" tabIndex={-1}>
              <Image
                src={cover.src}
                alt=""
                width={cover.width}
                height={cover.height}
                sizes="(max-width: 899px) 100vw, 680px"
                preload
                loading="eager"
                fetchPriority="high"
              />
            </Link>
          ) : null}
          <p className="hub-lead__edition">
            <strong>Latest edition</strong> <span>{issue.edition.periodLabel}</span>
          </p>
          <h2 id="ssk-hub-front" className="hub-lead__title">
            <Link href={path}>{issue.heading ?? displayTitle(issue.cardTitle)}</Link>
          </h2>
          {cover ? null : <p className="hub-lead__theme">{issue.theme}</p>}
          <Link className="hub-button" href={path}>
            Read this edition
          </Link>
        </div>
        <div className="hub-lead__contents">
          <h3 className="hub-lead__label">In this edition</h3>
          <ol className="hub-contents">
            {(issue.stories ?? []).map((story) => (
              <li key={story.id}>
                <Link href={`${path}#${story.id}`} prefetch={false}>
                  {story.headline}
                </Link>
              </li>
            ))}
          </ol>
          {briefs > 0 ? (
            <Link className="hub-lead__briefs" href={`${path}#ssk-briefs-title`} prefetch={false}>
              Plus {briefs} short {briefs === 1 ? "brief" : "briefs"}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export type HubSectionSummary = { count: number; newest: { title: string; href: string } };

function SectionList({ sections }: { sections: Record<HubSectionId, HubSectionSummary> }) {
  return (
    <section className="hub-sections" aria-labelledby="ssk-folders-title">
      <div className="container">
        <h2 id="ssk-folders-title" className="hub-heading">
          Browse by section
        </h2>
        <ul className="list-reset">
          {HUB_SECTIONS.map(({ id, name, path, about, unit, pick }) => {
            const { count, newest } = sections[id];
            return (
              <li key={id} className="hub-section" data-hub-section={id}>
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
                  {count} {unit[count === 1 ? 0 : 1]}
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
    <main id="main-content" className="page-shell ssk-page hub-home">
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
              <span className="ssk-masthead__tm" aria-hidden="true">
                ™
              </span>
            </h1>
            <p className="hub-masthead__tagline">{SSK_AI_HUB.tagline}</p>
          </div>
        }
        lead={latest ? <LeadEdition issue={latest} /> : null}
      />
      <SectionList sections={sections} />
      <section className="hub-about" aria-label="About SSK AI Hub">
        <div className="container hub-about__inner">
          <p>
            SSK AI Hub is an independent AI publication, founded and edited by <Link href="/about">Ravindra SSK</Link>.
          </p>
          <LinkedInSubscribe />
        </div>
      </section>
    </main>
  );
}
