import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { HubAbout, HubListHead, HubOpening } from "@/components/ssk-ai/hub-section-page";
import { StoryRow } from "@/components/ssk-ai/story-row";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { getHubFacets, getHubIndex } from "@/lib/ssk-ai/hub-index";
import { HUB_PATH } from "@/lib/ssk-ai/hub-sections";
import { EDITION_LABEL } from "@/lib/ssk-ai/finder/data";
import { TOOLS_PATH, FINDER_PATH, experienceMetadata } from "@/lib/ssk-ai/standalone-pages";

const description = "Free interactive AI utilities for students, researchers and developers, starting with the AI Model Finder.";
export const metadata = experienceMetadata(TOOLS_PATH, "AI Tools | SSK AI Hub", description);

/** What the Model Finder answers. */
const ANSWERS = [
  { question: "Which model fits my work?", how: "Answer five questions to get one pick, the reasons, and cheaper or stronger options." },
  { question: "What will the API cost?", how: "Enter your requests and words to price every text model for the same work." },
  { question: "Will something I use stop working?", how: "Search for a model to see its date and what to move to." },
] as const;

const TOPIC = "models";
const STORIES = 5;

export default function ToolsPage() {
  // Weekly stories only: a monthly recap would repeat them.
  const stories = getHubIndex()
    .filter((entry) => entry.section === "tech-news" && !entry.whole && entry.topics.includes(TOPIC))
    .slice(0, STORIES);
  const topicNames = new Map(getHubFacets().topics.map(({ id, label }) => [id, label]));

  return (
    <main id="main-content" className="page-shell ssk-page hub-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "AI Tools",
          description,
          url: `${DEFAULT_SITE_URL}${TOOLS_PATH}`,
          hasPart: [{ "@type": "WebApplication", name: "AI Model Finder", url: `${DEFAULT_SITE_URL}${FINDER_PATH}` }],
        }}
      />
      <HubOpening title="AI Tools" line={description} count="1 free tool, no account required" />

      <section className="hub-lead hub-lead--tool hub-field" aria-labelledby="ssk-tools-lead">
        <div className="container hub-lead__grid">
          <div className="hub-lead__story">
            <div>
              <p className="hub-lead__edition">
                <strong>Free tool</strong> <span>{EDITION_LABEL}</span>
              </p>
              <h2 id="ssk-tools-lead" className="hub-lead__title">
                <Link href={FINDER_PATH}>AI Model Finder</Link>
              </h2>
            </div>
            <Link className="hub-button" href={FINDER_PATH}>
              Open Model Finder
            </Link>
          </div>
          <div className="hub-lead__contents">
            <h3 className="hub-lead__label">What it answers</h3>
            <ul className="hub-answers list-reset">
              {ANSWERS.map(({ question, how }) => (
                <li key={question}>
                  <strong>{question}</strong>
                  <span>{how}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="hub-stories" aria-labelledby="ssk-tools-stories">
        <div className="container">
          <HubListHead
            id="ssk-tools-stories"
            title="Recent stories about models"
            status={`The newest ${stories.length} from Tech News`}
          />
          <ol className="hub-rows list-reset">
            {stories.map((entry) => (
              <StoryRow key={entry.href} entry={entry} topicNames={topicNames} />
            ))}
          </ol>
          <Link className="hub-button hub-button--quiet" href={`${HUB_PATH}?topic=${TOPIC}`}>
            See all stories about models
          </Link>
        </div>
      </section>
      <HubAbout />
    </main>
  );
}
