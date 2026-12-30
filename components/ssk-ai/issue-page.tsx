import Link from "next/link";

import { AmieVisual } from "@/components/ssk-ai/amie-visual";
import { BuildOrSkipLab } from "@/components/ssk-ai/build-lab";
import { DataTable } from "@/components/ssk-ai/data-table";
import { CodedDiagram } from "@/components/ssk-ai/diagrams";
import {
  CostPerResultBlock,
  EditionChecklistBlock,
  EditionExperimentBlock,
  EditionQuizBlock,
  InteractiveBlock,
} from "@/components/ssk-ai/interactives";
import { MissionLab } from "@/components/ssk-ai/mission-lab";
import { MonthlyCapsulePage } from "@/components/ssk-ai/monthly-capsule";
import { WhatWeCanBuild } from "@/components/ssk-ai/projects";
import { ReadingEnd } from "@/components/ssk-ai/reading-end";
import { ReadingFrame } from "@/components/ssk-ai/reading-frame";
import { RichText, richText } from "@/components/ssk-ai/rich-text";
import { SourceNote, StorySection } from "@/components/ssk-ai/story";
import { getIssueNeighbours, getKeepReadingForIssue } from "@/lib/reader";
import { canonicalizeInternalHref, getIssuePath, getMonthKey, TECH_NEWS } from "@/lib/ssk-ai";
import { readingTimes, storyItem, type ContentsItem } from "@/lib/ssk-ai/reading";
import { broadcastPath } from "@/lib/ssk-ai/broadcast";
import { getRelatedStories } from "@/lib/ssk-ai/related";
import type { SskAiIssue } from "@/lib/ssk-ai/types";

/** The edition's index table: what was announced when, and the question it leaves. */
function ReadingList({ issue, coverLines }: { issue: SskAiIssue; coverLines: readonly string[] }) {
  const rows = issue.readingList ?? [];
  const labels = issue.readingListLabels;
  const anchors = new Set([...(issue.stories ?? []), ...(issue.briefs?.items ?? [])].map(({ id }) => id));

  return (
    <section className="hub-part" aria-labelledby="ssk-reading-list-title">
      <h2 id="ssk-reading-list-title">{glanceTitle(issue)}</h2>
      {coverLines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <DataTable
        labelledBy="ssk-reading-list-title"
        columns={["Development", "Announcement date", labels?.detail ?? "The question for builders"]}
        rows={rows.map((row) => ({
          key: row.storyId,
          cells: [
            anchors.has(row.storyId) ? <a href={`#${row.storyId}`}>{row.development}</a> : row.development,
            row.announced,
            row.question,
          ],
        }))}
      />
    </section>
  );
}

const glanceTitle = (issue: SskAiIssue) => issue.readingListLabels?.title ?? "This week's reading list";

/** Longer than this, a cover line goes with the table instead of the contents list. */
const SHORT_LINE = 80;

/** The cover's own title and subtitle, unless the title above already says them. */
function coverLines(issue: SskAiIssue) {
  const said = `${issue.heading ?? issue.title} ${issue.theme}`;
  const lines = [issue.poster.title, issue.poster.theme].filter((line) => !said.includes(line));
  const isShort = (line: string) => !issue.readingList?.length || line.length <= SHORT_LINE;
  return { short: lines.filter(isShort), long: lines.filter((line) => !isShort(line)) };
}

/** Everything a reader can jump to, in page order: the stories, then what follows them. */
function contentsOf(issue: SskAiIssue): ContentsItem[] {
  const interactive = [issue.openingInteractive, issue.missionLab, issue.buildLab, issue.experiment, issue.checklist, issue.quiz];
  return [
    ...(issue.stories ?? []).map(storyItem),
    ...(issue.briefs?.items.length ? [{ id: "ssk-briefs-title", title: issue.briefs.heading }] : []),
    ...(issue.readingList?.length ? [{ id: "ssk-reading-list-title", title: glanceTitle(issue) }] : []),
    ...interactive.flatMap((block) => (block ? [{ id: block.id, title: block.heading }] : [])),
    ...(issue.closingSections ?? []).map(({ id, heading }) => ({ id, title: heading })),
    ...(issue.biggerPicture ? [{ id: "ssk-bigger-picture", title: issue.biggerPicture.heading }] : []),
    ...(issue.projects?.length ? [{ id: "ssk-build-title", title: "What Can We Build?" }] : []),
    { id: "ssk-sources", title: "Sources & Verification" },
  ];
}

export function SskAiIssuePage({ issue }: { issue: SskAiIssue }) {
  // Monthly editions are visual recaps, not weekly deep dives. They keep their own order of
  // parts while sharing the frame and the edition data model.
  if (issue.monthly) {
    return <MonthlyCapsulePage issue={issue} monthly={issue.monthly} />;
  }

  const stories = issue.stories ?? [];
  const briefs = issue.briefs?.items ?? [];
  const cover = coverLines(issue);
  const lab = issue.missionLab ?? issue.openingInteractive ?? issue.buildLab;

  /** The text, with or without the buttons that open a folded story. */
  const text = (foldable: boolean) => (
    <>
      <section className="hub-opening" aria-label="Opening">
        {(issue.opening ?? []).map((paragraph) => (
          <RichText key={paragraph.slice(0, 40)} text={paragraph} />
        ))}
      </section>

      {stories.map((story) => (
        <div key={story.id}>
          {story.sectionHeading ? <h2 className="hub-group">{story.sectionHeading}</h2> : null}
          <StorySection
            story={story}
            labels={issue.storyLabels}
            related={getRelatedStories(issue, story.id)}
            foldable={foldable}
          />
        </div>
      ))}

      {issue.briefs && briefs.length > 0 ? (
        <section className="hub-part" aria-labelledby="ssk-briefs-title">
          <p className="hub-kicker">Focused briefs</p>
          <h2 id="ssk-briefs-title">{issue.briefs.heading}</h2>
          {briefs.map((brief) => (
            <article className="hub-brief" id={brief.id} key={brief.id} aria-labelledby={`${brief.id}-title`}>
              <h3 id={`${brief.id}-title`}>{brief.title}</h3>
              <p className="hub-brief__date">{brief.date}</p>
              {brief.visual ? <AmieVisual visual={brief.visual} /> : null}
              {brief.body.map((paragraph, index) => (
                <RichText key={`${brief.id}-${index}`} text={paragraph} />
              ))}
            </article>
          ))}
        </section>
      ) : null}

      {issue.readingList?.length ? <ReadingList issue={issue} coverLines={cover.long} /> : null}

      {issue.openingInteractive ? <InteractiveBlock block={issue.openingInteractive} level={2} /> : null}

      {issue.missionLab ? <MissionLab lab={issue.missionLab} /> : null}

      {issue.buildLab ? (
        <section className="hub-part" aria-labelledby={`${issue.buildLab.id}-title`} id={issue.buildLab.id}>
          <BuildOrSkipLab lab={issue.buildLab} />
        </section>
      ) : null}

      {issue.experiment && "kind" in issue.experiment ? <CostPerResultBlock experiment={issue.experiment} /> : null}
      {issue.experiment && !("kind" in issue.experiment) ? <EditionExperimentBlock experiment={issue.experiment} /> : null}

      {issue.checklist ? <EditionChecklistBlock checklist={issue.checklist} /> : null}

      {issue.quiz ? <EditionQuizBlock quiz={issue.quiz} /> : null}

      {(issue.closingSections ?? []).map((section) => (
        <section className="hub-part" aria-labelledby={`${section.id}-title`} id={section.id} key={section.id}>
          {section.eyebrow ? <p className="hub-kicker">{section.eyebrow}</p> : null}
          <h2 id={`${section.id}-title`}>{section.heading}</h2>
          {section.body.map((paragraph, index) => (
            <RichText key={`${section.id}-body-${index}`} text={paragraph} />
          ))}
          {section.options && section.options.length > 0 ? (
            <ul>
              {section.options.map((option) => (
                <li key={option.label}>
                  <strong>{option.label}</strong> {richText(option.text)}
                </li>
              ))}
            </ul>
          ) : null}
          {(section.after ?? []).map((paragraph, index) => (
            <RichText key={`${section.id}-after-${index}`} text={paragraph} />
          ))}
          {section.diagram ? <CodedDiagram id={section.diagram.id} caption={section.diagram.caption} /> : null}
        </section>
      ))}

      {issue.biggerPicture ? (
        <section className="hub-part" aria-labelledby="ssk-bigger-picture">
          <p className="hub-kicker">Bigger picture</p>
          <h2 id="ssk-bigger-picture">{issue.biggerPicture.heading}</h2>
          <p className="hub-lede">{issue.biggerPicture.lede}</p>
          {issue.biggerPicture.sections.map((section) => (
            <div className="hub-block" key={section.title}>
              <h3>{section.title}</h3>
              <RichText text={section.body} />
            </div>
          ))}
          <RichText text={issue.biggerPicture.watchNext} />
        </section>
      ) : null}

      {issue.projects && issue.projects.length > 0 ? <WhatWeCanBuild issue={issue} /> : null}

      <section className="hub-part" aria-labelledby="ssk-sources">
        <h2 id="ssk-sources">Sources &amp; Verification</h2>
        <div className="hub-sources">
          {[...stories, ...briefs].map(({ id, source }) =>
            source ? <SourceNote key={id} summary={source.heading} source={source} /> : null,
          )}
        </div>
        {issue.generalSourceNote ? <RichText text={issue.generalSourceNote} /> : null}
      </section>

      {issue.relatedReading && issue.relatedReading.length > 0 ? (
        <p className="hub-elsewhere">
          {issue.relatedReading.map((part, index) =>
            typeof part === "string" ? (
              <span key={`related-text-${index}`}>{part}</span>
            ) : part.href.startsWith("#") ? (
              <a key={part.href} href={part.href}>
                {part.label}
              </a>
            ) : (
              <Link key={part.href} href={canonicalizeInternalHref(part.href)}>
                {part.label}
              </Link>
            ),
          )}
        </p>
      ) : null}
    </>
  );
  const times = readingTimes(text(false));

  return (
    <ReadingFrame
      section={TECH_NEWS}
      date={{ iso: issue.datePublished, label: issue.dateLabel }}
      title={issue.heading ?? issue.title}
      meta={[`Vol. ${issue.edition.volume}, Weekly No. ${issue.edition.number}`, issue.edition.periodLabel, `${times.full}\u00a0min\u00a0read`]}
      theme={issue.theme}
      hero={issue.hero}
      covers={{ month: getMonthKey(issue), days: [issue.edition.periodStart, issue.edition.periodEnd].map((day) => Number(day.slice(8))) as [number, number] }}
      times={times}
      actions={
        <>
          {stories.length || briefs.length ? <Link className="hub-cover__link" href={broadcastPath(issue.slug)}>Listen to AI broadcast</Link> : null}
          {lab ? <a className="hub-cover__link" href={`#${lab.id}`}>Go to the interactive: {lab.heading}</a> : null}
        </>
      }
      contents={{
        items: contentsOf(issue),
        heading: issue.tocHeading ?? "In this edition",
        notes: cover.short,
        unit: "stories",
      }}
      end={
        <ReadingEnd
          path={getIssuePath(issue)}
          title={issue.title}
          noun="edition"
          {...getIssueNeighbours(issue)}
          more={getKeepReadingForIssue()}
          back={[{ href: TECH_NEWS.path, label: `Back to the ${TECH_NEWS.name} archive` }]}
        />
      }
    >
      {text(times.short !== null)}
    </ReadingFrame>
  );
}
