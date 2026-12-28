import type { ReactNode } from "react";

import { Development } from "@/components/ssk-ai/development";
import { developmentAnchor } from "@/lib/ssk-ai/anchors";
import { beyondModels, novemberClosing, novemberIntro, novemberStories } from "@/lib/ssk-ai/monthly/november-2026";

type Story = (typeof novemberStories)[number] | (typeof beyondModels)[number];

/** One development: what happened, the action line, and its primary sources. */
function ReviewStory({ story, number }: { story: Story; number?: number }) {
  return (
    <Development id={developmentAnchor(story.title)} number={number} name={story.title}>
      <p>{story.body}</p>
      <p>
        <strong>{story.action}</strong>
      </p>
      <p className="hub-dev__sources">
        <span>Source{story.sources.length > 1 ? "s" : ""}</span>
        {story.sources.map(([label, href]) => (
          <a href={href} key={href} target="_blank" rel="noopener noreferrer">
            {label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </p>
    </Development>
  );
}

/** The November 2026 editorial. Copy comes verbatim from lib/ssk-ai/monthly/november-2026.ts. */
export function NovemberEditorial({ actions }: { actions: ReactNode }) {
  return (
    <>
      <section className="hub-opening" aria-label="Introduction">
        {novemberIntro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <section className="hub-part" aria-labelledby="developments">
        <h2 id="developments">10 developments worth your attention</h2>
        {novemberStories.map((story, index) => (
          <ReviewStory key={story.title} story={story} number={index + 1} />
        ))}
      </section>

      <section className="hub-part" aria-labelledby="beyond-the-models">
        <h2 id="beyond-the-models">Beyond the models</h2>
        {beyondModels.map((story) => (
          <ReviewStory key={story.title} story={story} />
        ))}
      </section>

      <section className="hub-part" aria-labelledby="make-december-practical">
        <h2 id="make-december-practical">Make December more practical</h2>
        <p>{novemberClosing}</p>
        {actions}
      </section>
    </>
  );
}
