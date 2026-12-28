import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { developmentAnchor } from "@/lib/ssk-ai/anchors";
import type { MonthlyArchiveEntry } from "@/lib/ssk-ai/monthly/archive";
import { beyondModels, novemberClosing, novemberIntro, novemberStories } from "@/lib/ssk-ai/monthly/november-2026";

type StoryProps = {
  /** In-page anchor, from `developmentAnchor()`. */
  id: string;
  title: string;
  body: string;
  action: string;
  sources: readonly (readonly [string, string])[];
};

/** One development: what happened, the action line, and its primary sources. */
export function ReviewStory({ id, title, body, action, sources }: StoryProps) {
  return (
    <section className="ssk-review__story" id={id}>
      <h3>{title}</h3>
      <p className="ssk-review__story-body">{body}</p>
      <p className="ssk-review__action">{action}</p>
      <p className="ssk-review__sources">
        <span className="ssk-review__sources-label">Source{sources.length > 1 ? "s" : ""}</span>
        {sources.map(([label, href]) => (
          <a className="inline-link" href={href} key={href} target="_blank" rel="noopener noreferrer">
            {label}
            <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </p>
    </section>
  );
}

/**
 * The November 2026 editorial, rendered once — on /ssk-ai/monthly/2026-11. Copy comes
 * verbatim from lib/ssk-ai/monthly/november-2026.ts.
 */
export function NovemberEditorial({ actions }: { actions?: ReactNode }) {
  return (
    <div className="ssk-review__article ssk-review__article--native">
      {novemberIntro.map((paragraph) => (
        <p key={paragraph} className="ssk-review__intro">
          {paragraph}
        </p>
      ))}

      <h2 className="ssk-review__heading" id="developments">
        10 developments worth your attention
      </h2>
      {novemberStories.map((story, index) => (
        <ReviewStory key={story.title} {...story} id={developmentAnchor(story.title)} title={`${index + 1}. ${story.title}`} />
      ))}

      <h2 className="ssk-review__heading" id="beyond-the-models">
        Beyond the models
      </h2>
      {beyondModels.map((story) => (
        <ReviewStory key={story.title} {...story} id={developmentAnchor(story.title)} />
      ))}

      <h2 className="ssk-review__heading" id="make-december-practical">
        Make December more practical
      </h2>
      <p>{novemberClosing}</p>
      {actions}
    </div>
  );
}

/** Artwork for an archive card, or a typographic panel when a month has no cover. */
export function MonthArt({ entry, sizes, priority = false }: { entry: MonthlyArchiveEntry; sizes: string; priority?: boolean }) {
  if (entry.art) {
    return (
      <Image
        src={entry.art.src}
        alt=""
        width={entry.art.width}
        height={entry.art.height}
        sizes={sizes}
        preload={priority}
        loading={priority ? "eager" : "lazy"}
        className="ssk-month-card__img"
      />
    );
  }
  const [monthWord, year] = entry.label.split(" ");
  return (
    <span className="ssk-month-card__panel" aria-hidden="true">
      <span className="ssk-month-card__panel-kicker">SSK AI Hub · Month in review</span>
      <span className="ssk-month-card__panel-month">{monthWord}</span>
      <span className="ssk-month-card__panel-year">{year}</span>
    </span>
  );
}
