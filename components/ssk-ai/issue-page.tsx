import Link from "next/link";

import { AmieVisual } from "@/components/ssk-ai/amie-visual";
import { CodedDiagram } from "@/components/ssk-ai/diagrams";
import { LinkedInSubscribe } from "@/components/ssk-ai/linkedin-subscribe";
import { MonthlyCapsulePage } from "@/components/ssk-ai/monthly-capsule";
import { SskAiPoster } from "@/components/ssk-ai/poster";
import { WhatWeCanBuild } from "@/components/ssk-ai/projects";
import { BuildOrSkipLab } from "@/components/ssk-ai/build-lab";
import {
  EditionChecklistBlock,
  EditionExperimentBlock,
  EditionQuizBlock,
  InteractiveBlock,
} from "@/components/ssk-ai/interactives";
import { MissionLab } from "@/components/ssk-ai/mission-lab";
import { RichText, richText } from "@/components/ssk-ai/rich-text";
import { SourceLinks, StorySection } from "@/components/ssk-ai/story";
import { ContinueReading } from "@/components/reader/continue-reading";
import { ReaderFeedback } from "@/components/reader/reader-feedback";
import { ShareBar } from "@/components/reader/share-bar";
import { getIssueNeighbours, getKeepReadingForIssue } from "@/lib/reader";
import { canonicalizeInternalHref, getIssuePath, SSK_AI_HUB, TECH_NEWS } from "@/lib/ssk-ai";
import type { EditionBrief, ReadingListRow, SskAiIssue, SskAiStory } from "@/lib/ssk-ai/types";

function ReadingList({
  rows,
  stories,
  briefs,
  labels,
}: {
  rows: ReadingListRow[];
  stories: SskAiStory[];
  briefs: EditionBrief[];
  labels?: SskAiIssue["readingListLabels"];
}) {
  const title = labels?.title ?? "This week's reading list";
  const anchors = new Set([...stories.map((story) => story.id), ...briefs.map((brief) => brief.id)]);

  return (
    <section className="section section--tight" aria-labelledby="ssk-reading-list-title">
      <div className="container ssk-measure">
        <h2 id="ssk-reading-list-title" className="ssk-reading-list__title">
          {title}
        </h2>
        {/* The table has a hard minimum width and scrolls horizontally on a phone.
            A scroll container that only a mouse or finger can move is a keyboard
            trap for its content (WCAG 2.1.1), so it takes focus and announces itself
            as a region — the same pattern as the desk's cadence table. */}
        <div className="card ssk-reading-list" tabIndex={0} role="region" aria-label={title}>
          <table className="ssk-reading-list__table">
            <thead>
              <tr>
                <th scope="col">Development</th>
                <th scope="col">Announcement date</th>
                <th scope="col">{labels?.detail ?? "The question for builders"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const linked = anchors.has(row.storyId);
                return (
                  <tr key={row.storyId}>
                    <th scope="row">
                      {linked ? <a href={`#${row.storyId}`}>{row.development}</a> : row.development}
                    </th>
                    <td>{row.announced}</td>
                    <td>{row.question}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export function SskAiIssuePage({ issue }: { issue: SskAiIssue }) {
  // Monthly editions are visual recaps, not weekly deep dives — they render
  // through their own layout while sharing the edition data model.
  if (issue.monthly) {
    return <MonthlyCapsulePage issue={issue} monthly={issue.monthly} />;
  }

  const opening = issue.opening ?? [];
  const stories = issue.stories ?? [];
  const readingList = issue.readingList ?? [];
  const briefs = issue.briefs?.items ?? [];

  return (
    <main id="main-content" className="page-shell ssk-page">
      <article>
        <header className="section section--tight">
          <div className="container ssk-issue-hero">
            <p className="ssk-kicker">
              <Link href={SSK_AI_HUB.path}>{SSK_AI_HUB.name}</Link>
              <span aria-hidden="true"> · </span>
              <Link href={TECH_NEWS.path}>{TECH_NEWS.name}</Link>
              <span aria-hidden="true"> · </span>
              <time dateTime={issue.datePublished}>{issue.dateLabel}</time>
            </p>
            <h1 className="page-title ssk-issue-h1">{issue.heading ?? issue.title}</h1>
            <p className="ssk-edition-rule">
              <span>Vol. {issue.edition.volume}</span>
              <span aria-hidden="true">·</span>
              <span>
                {issue.edition.kind === "monthly" ? "Month in review" : `Weekly No. ${issue.edition.number}`}
              </span>
              <span aria-hidden="true">·</span>
              <span>Covering {issue.edition.periodLabel}</span>
            </p>
            <p className="ssk-issue-theme">{issue.theme}</p>
            <SskAiPoster poster={issue.poster} datePublished={issue.datePublished} />
            {issue.hero ? (
              <AmieVisual visual={issue.hero} sizes="(max-width: 1100px) 100vw, 1100px" priority />
            ) : null}
            <nav
              className="ssk-toc"
              aria-labelledby={issue.tocHeading ? "ssk-toc-title" : undefined}
              aria-label={issue.tocHeading ? undefined : "Stories in this issue"}
            >
              {issue.tocHeading ? (
                <h2 id="ssk-toc-title" className="ssk-toc__title">
                  {issue.tocHeading}
                </h2>
              ) : null}
              <ol>
                {stories.map((story) => (
                  <li key={story.id}>
                    <a href={`#${story.id}`}>
                      <span aria-hidden="true">{String(story.rank).padStart(2, "0")}</span>
                      {story.headline}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </header>

        <section className="section section--tight" aria-label="Opening">
          <div className="container ssk-measure">
            {opening.map((paragraph) => (
              <RichText key={paragraph.slice(0, 40)} className="ssk-lede" text={paragraph} />
            ))}
            {issue.relatedReading && issue.relatedReading.length > 0 ? (
              <p className="ssk-lede">
                {issue.relatedReading.map((part, index) =>
                  typeof part === "string" ? (
                    <span key={`related-text-${index}`}>{part}</span>
                  ) : (
                    <Link key={part.href} className="inline-link" href={canonicalizeInternalHref(part.href)}>
                      {part.label}
                    </Link>
                  ),
                )}
              </p>
            ) : null}
          </div>
        </section>

        {issue.openingInteractive ? (
          <div className="section section--tight">
            <div className="container ssk-measure">
              <InteractiveBlock block={issue.openingInteractive} level={2} />
            </div>
          </div>
        ) : null}

        {issue.missionLab ? (
          <div className="section section--tight">
            <div className="container">
              <MissionLab lab={issue.missionLab} />
            </div>
          </div>
        ) : null}

        {readingList.length > 0 ? <ReadingList rows={readingList} stories={stories} briefs={briefs} labels={issue.readingListLabels} /> : null}

        {stories.map((story) => (
          <div className="section section--tight" key={story.id}>
            <div className="container">
              {story.sectionHeading ? (
                <h2 className="section-title ssk-story-group">{story.sectionHeading}</h2>
              ) : null}
              <StorySection story={story} labels={issue.storyLabels} visualPlacement={issue.visualPlacement} />
              {story.interactive ? (
                <div className="ssk-measure ssk-ix-slot">
                  <InteractiveBlock block={story.interactive} level={3} />
                </div>
              ) : null}
            </div>
          </div>
        ))}

        {issue.briefs && briefs.length > 0 ? (
          <section className="section section--tight" aria-labelledby="ssk-briefs-title">
            <div className="container ssk-measure">
              <span className="eyebrow">Focused briefs</span>
              <h2 id="ssk-briefs-title" className="section-title">
                {issue.briefs.heading}
              </h2>
              <div className="ssk-briefs">
                {briefs.map((brief) => (
                  <article className="card ssk-brief" id={brief.id} key={brief.id} aria-labelledby={`${brief.id}-title`}>
                    <p className="ssk-brief__date">{brief.date}</p>
                    <h3 id={`${brief.id}-title`} className="ssk-brief__title">
                      {brief.title}
                    </h3>
                    {brief.visual ? <AmieVisual visual={brief.visual} /> : null}
                    {brief.body.map((paragraph, index) => (
                      <RichText key={`${brief.id}-${index}`} text={paragraph} className="ssk-prose" />
                    ))}
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {issue.buildLab ? (
          <section className="section section--tight ssk-closing" aria-labelledby={`${issue.buildLab.id}-title`} id={issue.buildLab.id}>
            <div className="container ssk-measure">
              <BuildOrSkipLab lab={issue.buildLab} />
            </div>
          </section>
        ) : null}

        {issue.experiment ? (
          <div className="section section--tight">
            <div className="container ssk-measure">
              <EditionExperimentBlock experiment={issue.experiment} />
            </div>
          </div>
        ) : null}

        {issue.checklist ? (
          <div className="section section--tight">
            <div className="container ssk-measure">
              <EditionChecklistBlock checklist={issue.checklist} />
            </div>
          </div>
        ) : null}

        {issue.quiz ? (
          <div className="section section--tight">
            <div className="container ssk-measure">
              <EditionQuizBlock quiz={issue.quiz} />
            </div>
          </div>
        ) : null}

        {(issue.closingSections ?? []).map((section) => (
          <section
            className="section section--tight ssk-closing"
            aria-labelledby={`${section.id}-title`}
            id={section.id}
            key={section.id}
          >
            <div className="container ssk-measure">
              {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
              <h2 id={`${section.id}-title`} className="section-title">
                {section.heading}
              </h2>
              {section.body.map((paragraph, index) => (
                <RichText key={`${section.id}-body-${index}`} text={paragraph} className="ssk-prose" />
              ))}
              {section.options && section.options.length > 0 ? (
                <ul className="ssk-closing__options">
                  {section.options.map((option) => (
                    <li key={option.label}>
                      <strong>{option.label}</strong> {richText(option.text)}
                    </li>
                  ))}
                </ul>
              ) : null}
              {(section.after ?? []).map((paragraph, index) => (
                <RichText key={`${section.id}-after-${index}`} text={paragraph} className="ssk-prose" />
              ))}
              {section.diagram ? <CodedDiagram id={section.diagram.id} caption={section.diagram.caption} /> : null}
            </div>
          </section>
        ))}

        {issue.biggerPicture ? (
        <section className="section" aria-labelledby="ssk-bigger-picture">
          <div className="container ssk-measure">
            <span className="eyebrow">Bigger picture</span>
            <h2 id="ssk-bigger-picture" className="section-title">
              {issue.biggerPicture.heading}
            </h2>
            <p className="ssk-bigger-lede">{issue.biggerPicture.lede}</p>
            <div className="ssk-bigger-grid">
              {issue.biggerPicture.sections.map((section) => (
                <article className="card" key={section.title}>
                  <h3 className="ssk-bigger-title">{section.title}</h3>
                  <p className="ssk-prose">{richText(section.body)}</p>
                </article>
              ))}
            </div>
            <p className="ssk-prose ssk-watch-next">{richText(issue.biggerPicture.watchNext)}</p>
          </div>
        </section>
        ) : null}

        {issue.projects && issue.projects.length > 0 ? (
          <section className="section section--tight">
            <div className="container">
              <WhatWeCanBuild issue={issue} />
            </div>
          </section>
        ) : null}

        <section className="section section--tight" aria-labelledby="ssk-sources">
          <div className="container ssk-measure">
            <h2 id="ssk-sources" className="section-title">
              Sources &amp; Verification
            </h2>
            <div className="ssk-sources">
              {stories.map((story) => (
                <details className="ssk-source" key={story.id}>
                  <summary>{story.source.heading}</summary>
                  <p>{richText(story.source.body)}</p>
                  <SourceLinks links={story.source.links} />
                </details>
              ))}
              {briefs
                .filter((brief) => brief.source)
                .map((brief) => (
                  <details className="ssk-source" key={brief.id}>
                    <summary>{brief.source!.heading}</summary>
                    <p>{richText(brief.source!.body)}</p>
                    <SourceLinks links={brief.source!.links} />
                  </details>
                ))}
              {issue.generalSourceNote ? <p className="ssk-prose">{richText(issue.generalSourceNote)}</p> : null}
            </div>
            <ReaderFeedback path={getIssuePath(issue)} />
            <ShareBar path={getIssuePath(issue)} title={issue.title} />
            <ContinueReading seriesLabel="edition" {...getIssueNeighbours(issue)} more={getKeepReadingForIssue(issue)} />
            <LinkedInSubscribe />
            <p className="ssk-back">
              <Link className="inline-link" href={TECH_NEWS.path}>
                Back to the {TECH_NEWS.name} archive <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </section>
      </article>
    </main>
  );
}
