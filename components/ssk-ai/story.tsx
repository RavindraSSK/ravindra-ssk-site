import Link from "next/link";
import type { ReactNode } from "react";

import { CodedDiagram } from "@/components/ssk-ai/diagrams";
import { AmieVisual } from "@/components/ssk-ai/amie-visual";
import { DataTable } from "@/components/ssk-ai/data-table";
import { InteractiveBlock } from "@/components/ssk-ai/interactives";
import { RichText, richText } from "@/components/ssk-ai/rich-text";
import { mainBlock } from "@/lib/ssk-ai/reading";
import type { RelatedStory } from "@/lib/ssk-ai/related";
import type { BeforeChangeResult, SskAiStory, StoryApplication, StoryBlockLabels, StoryCopy } from "@/lib/ssk-ai/types";

export const DEFAULT_STORY_LABELS: StoryBlockLabels = {
  happened: "What happened?",
  new: "What's actually new?",
  matters: "Why it matters",
  applications: "Practical Applications",
  example: "Real-World Example",
  takeaway: "Developer Takeaway",
};

const STORY_IMAGE_SIZES = "(max-width: 1099px) 100vw, 816px";
const TALL_IMAGE_SIZES = "(max-width: 767px) 100vw, 320px";

/** One paragraph or several, each rendered as its own paragraph. */
function Paragraphs({ text }: { text: StoryCopy }) {
  const paragraphs = Array.isArray(text) ? text : [text];
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <RichText key={`${index}-${paragraph.slice(0, 32)}`} text={paragraph} />
      ))}
    </>
  );
}

function Block({ id, heading, main = false, children }: {
  id: string;
  heading: string;
  /** The one block of a story that has more weight than the others. */
  main?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={main ? "hub-block hub-block--main" : "hub-block"}>
      <h3 id={id}>{heading}</h3>
      {children}
    </div>
  );
}

/** The parts the short version folds away. No margins of its own, so folded means no space at all. */
function More({ children }: { children: ReactNode }) {
  return (
    <div className="hub-more" data-more="" suppressHydrationWarning>
      {children}
    </div>
  );
}

function Applications({ applications }: { applications: StoryApplication[] }) {
  const groups = [
    { heading: "Demonstrated / Stated applications", items: applications.filter((item) => item.kind === "demonstrated") },
    { heading: "Potential applications", items: applications.filter((item) => item.kind === "potential") },
  ];

  return (
    <div className="hub-apps">
      {groups.map(({ heading, items }) => (
        <div key={heading}>
          <h4>{heading}</h4>
          <ul>
            {items.map((item) => (
              <li key={item.text}>
                {item.text}
                {item.attribution ? <span className="hub-apps__note"> ({item.attribution})</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Before, change, result: three rings on one wire across the field, the last one filled. */
function Steps({ steps }: { steps: BeforeChangeResult }) {
  return (
    <dl className="hub-steps hub-field">
      {(
        [
          ["Before", steps.before],
          ["Change", steps.change],
          ["Result", steps.result],
        ] as const
      ).map(([label, text]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SourceLinks({ links }: { links?: SskAiStory["source"]["links"] }) {
  if (!links || links.length === 0) return null;
  return (
    <ul className="hub-source__links list-reset">
      {links.map((link) => (
        <li key={link.href}>
          <a href={link.href} target="_blank" rel="noopener noreferrer">
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function SourceNote({ summary, source }: { summary: string; source: SskAiStory["source"] }) {
  return (
    <details className="hub-source">
      <summary>{summary}</summary>
      <p>{richText(source.body)}</p>
      <SourceLinks links={source.links} />
    </details>
  );
}

/** Other editions' stories on the same subject. */
function Related({ stories }: { stories: readonly RelatedStory[] }) {
  if (stories.length === 0) return null;
  return (
    <ul className="hub-related list-reset">
      {stories.map((story) => (
        <li key={story.href}>
          <span>
            {story.when === "earlier" ? "Earlier" : "Since then"}, {story.dateLabel}:
          </span>{" "}
          <Link href={story.href} prefetch={false}>
            {story.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Status, type and buildability with its note, and who it is for: text, not badges. */
function Facts({ story }: { story: SskAiStory }) {
  const facts = [
    ["Status", story.status],
    ["Type", story.type],
    ["Buildability", story.buildability && [story.buildability, story.buildabilityNote].filter(Boolean).join(", ")],
    ["For", story.audienceTags.join(", ")],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  return (
    <ul className="hub-story__facts list-reset">
      {facts.map(([label, value]) => (
        <li key={label}>
          <strong>{label}</strong> {value}
        </li>
      ))}
    </ul>
  );
}

export function StorySection({
  story,
  labels,
  related = [],
  foldable = false,
}: {
  story: SskAiStory;
  labels?: Partial<StoryBlockLabels>;
  related?: readonly RelatedStory[];
  /** The edition has a short version. */
  foldable?: boolean;
}) {
  const heading = { ...DEFAULT_STORY_LABELS, ...labels };
  const diagram = story.visual?.kind === "coded-diagram" ? story.visual : null;
  const photos = [story.leadImage, story.supportingImage, story.visual?.kind === "editorial-image" ? story.visual : null].filter(
    (photo) => photo != null,
  );
  // A tall picture stands beside the first block instead of filling the screen above it.
  const tall = photos.length === 1 && photos[0].height > photos[0].width * 0.9;
  const main = mainBlock(story, heading);
  const analysis = [
    ["matters", story.whyItMatters && <Paragraphs text={story.whyItMatters} />],
    ["apps", story.applications?.length ? <Applications applications={story.applications} /> : null],
    ["example", <Paragraphs key="example" text={story.realWorldExample} />],
    ["takeaway", story.developerTakeaway && <Paragraphs text={story.developerTakeaway} />],
  ] as const;
  const headings = { matters: heading.matters, apps: heading.applications, example: heading.example, takeaway: heading.takeaway };

  return (
    <section className="hub-story" id={story.id} aria-labelledby={`${story.id}-title`} data-story={foldable ? "" : undefined} suppressHydrationWarning>
      <header className="hub-story__header">
        <p className="hub-story__number" aria-hidden="true">
          {story.rank}
        </p>
        <h2 id={`${story.id}-title`} className="hub-story__title">
          <span className="sr-only">Story {story.rank}. </span>
          {story.headline}
        </h2>
        <Facts story={story} />
      </header>

      <div className={tall ? "hub-story__lead hub-story__lead--tall" : "hub-story__lead"}>
        {photos.map((photo) => (
          <AmieVisual key={photo.src} visual={photo} sizes={tall ? TALL_IMAGE_SIZES : STORY_IMAGE_SIZES} />
        ))}

        <Block id={`${story.id}-happened`} heading={heading.happened}>
          <Paragraphs text={story.whatHappened} />
          {story.whatHappenedTable ? (
            <DataTable
              caption={story.whatHappenedTable.caption}
              columns={story.whatHappenedTable.columns}
              rows={story.whatHappenedTable.rows.map((cells) => ({ key: cells[0], cells }))}
            />
          ) : null}
        </Block>
      </div>

      <More>
        {story.beforeChangeResult ? <Steps steps={story.beforeChangeResult} /> : null}
        {diagram ? <CodedDiagram id={diagram.diagram} caption={diagram.caption} /> : null}
        {story.lab ? <InteractiveBlock block={story.lab} level={3} /> : null}
        {(story.updates ?? []).map((update, index) => (
          <Block key={update.heading} id={`${story.id}-update-${index + 1}`} heading={update.heading}>
            <Paragraphs text={update.body} />
          </Block>
        ))}
        {story.whatsActuallyNew && story.whatsActuallyNew.length > 0 ? (
          <Block id={`${story.id}-new`} heading={heading.new}>
            <Paragraphs text={story.whatsActuallyNew} />
          </Block>
        ) : null}
      </More>

      {analysis.map(([key, text]) => {
        if (!text) return null;
        const block = (
          <Block key={key} id={`${story.id}-${key}`} heading={headings[key]} main={key === main}>
            {text}
          </Block>
        );
        return key === main ? block : <More key={key}>{block}</More>;
      })}

      {foldable ? (
        <button type="button" className="hub-button hub-button--quiet hub-story__open" data-open-story="">
          Read the full story
          <span className="sr-only">: {story.headline}</span>
        </button>
      ) : null}

      <More>
        {story.interactive ? <InteractiveBlock block={story.interactive} level={3} /> : null}
        <SourceNote summary={`Source attribution — ${story.source.heading}`} source={story.source} />
        <Related stories={related} />
      </More>
    </section>
  );
}
