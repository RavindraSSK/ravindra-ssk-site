import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { DataTable } from "@/components/ssk-ai/data-table";
import { HubAbout, HubOpening } from "@/components/ssk-ai/hub-section-page";
import { BillCalculator, ChangeChecker, ModelFinder, TaskEvidence } from "@/components/ssk-ai/model-finder";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { CHECKED, CHECKED_LABEL, MEDIA_MODELS, SOURCES, TEXT_MODELS } from "@/lib/ssk-ai/finder/data";
import { rate, usd } from "@/lib/ssk-ai/finder/recommend";
import { FINDER_PATH, TOOLS_PATH, experienceMetadata } from "@/lib/ssk-ai/standalone-pages";

const title = "AI Model Finder: Which AI Model Should You Use? | SSK AI Hub";
const description =
  "Answer a few questions and get a provisional model recommendation or self-hosted shortlist, compare task results, estimate costs and upcoming shutdown dates.";
export const metadata = experienceMetadata(FINDER_PATH, title, description);
export const dynamic = "force-static";

const PARTS = [
  { id: "find", label: "Find my model" },
  { id: "task-evidence", label: "Test on your tasks" },
  { id: "compare", label: "Compare all" },
  { id: "bill", label: "Estimate my bill" },
  { id: "changes", label: "Shutdown dates" },
  { id: "guide", label: "Understand the terms" },
] as const;

/** A short answer first, then what it means for a choice. */
const TERMS = [
  {
    term: "Token",
    brief: "A small piece of text. Four tokens are about three English words.",
    depth: "Makers bill by the million tokens. Other languages, and code, often need more tokens for the same text, so your own bill can be higher than an estimate made from English words.",
  },
  {
    term: "Input and output",
    brief: "Input is what you send. Output is what the model writes, and it costs more.",
    depth: "For most models here, output costs about five times as much as input. Asking for shorter answers often saves more than shortening your question.",
  },
  {
    term: "Context window",
    brief: "How much a model can hold at once: your prompt, files and the answer together.",
    depth: "Every text model here holds about one million tokens. Being able to hold a document is not the same as recalling every line of it, so check the page references in an answer.",
  },
  {
    term: "Thinking, or effort",
    brief: "How long a model works on a problem before it answers.",
    depth: "More thinking usually raises quality, and always raises the bill, because it is charged as output. Start with a light setting, and raise it for the tasks that fail.",
  },
  {
    term: "Open weights",
    brief: "A model you can download and run on your own servers.",
    depth: "It gives you control over data and location, but you pay for the hardware. Read the license too: open weights does not always mean free for every business.",
  },
  {
    term: "Score",
    brief: "One independent number for general ability, from Artificial Analysis.",
    depth: "It averages hard tests, each model at its best setting. A gap of one or two points means little. A gap of twenty is one you will notice. It does not know your work, so your own test comes last and counts most.",
  },
] as const;

const byScore = [...TEXT_MODELS].sort((a, b) => b.score.high - a.score.high || a.input - b.input);

export default function ModelFinderPage() {
  return (
    <main id="main-content" className="page-shell ssk-page hub-page finder-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "AI Model Finder",
          description,
          url: `${DEFAULT_SITE_URL}${FINDER_PATH}`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          dateModified: CHECKED,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <HubOpening
        title="AI Model Finder"
        line="Answer five questions. Get a provisional recommendation, cost assumptions, and a task-specific test."
        count={`${TEXT_MODELS.length + MEDIA_MODELS.length} models, prices checked ${CHECKED_LABEL}`}
      />
      <nav className="container finder-parts" aria-label="On this page">
        <ul className="list-reset">
          {PARTS.map(({ id, label }) => (
            <li key={id}>
              <Link href={`#${id}`}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="container finder-part" id="find" aria-labelledby="find-title">
        <h2 id="find-title" className="sr-only">
          Find my model
        </h2>
        <ModelFinder />
      </section>

      <section className="container finder-part" id="task-evidence" aria-labelledby="task-evidence-title">
        <h2 id="task-evidence-title">Compare on your own tasks</h2>
        <TaskEvidence />
      </section>

      <section className="container finder-part" id="compare" aria-labelledby="compare-title">
        <h2 id="compare-title">Compare every model</h2>
        <p className="finder-part__intro">
          Text models first, by independent score. Prices are for one million tokens. The test cost is what one hard task cost Artificial Analysis, from the lightest to the heaviest setting, and it is often a better guide than the token price.
        </p>
        <DataTable
          labelledBy="compare-title"
          columns={["Model", "General score (light / heavy)", "Hosted API price in / out", "Cost of one test task", "In brief"]}
          rows={byScore.map((model) => ({
            key: model.id,
            cells: [
              <span key="name">
                {model.name}
                <small>{[model.company, model.free && "free tier", model.open && "open weights"].filter(Boolean).join(", ")}</small>
              </span>,
              `${model.score.low} / ${model.score.high}`,
              `${rate(model.input)} / ${rate(model.output)}`,
              model.taskCost.low === model.taskCost.high ? usd(model.taskCost.low) : `${usd(model.taskCost.low)} to ${usd(model.taskCost.high)}`,
              model.brief,
            ],
          }))}
        />
        <h3 id="media-title">Images, video and audio</h3>
        <DataTable
          labelledBy="media-title"
          columns={["Model", "Price", "In brief"]}
          rows={MEDIA_MODELS.map((model) => ({
            key: model.id,
            cells: [
              <span key="name">
                {model.name}
                <small>{[model.company, model.free && "free tier"].filter(Boolean).join(", ")}</small>
              </span>,
              model.priceNote,
              model.brief,
            ],
          }))}
        />
      </section>

      <section className="container finder-part" id="bill" aria-labelledby="bill-title">
        <h2 id="bill-title">Estimate your hosted API bill</h2>
        <p className="finder-part__intro">
          For a text job, the numbers start from your answers above. Change them to match your app, and every text model is priced for the same work, cheapest first.
        </p>
        <BillCalculator />
        <p className="finder-part__note">
          List prices in US dollars, before tax and before thinking. Tools and web search cost extra too. Batch jobs and repeated prompts can cost half or less.
        </p>
      </section>

      <section className="container finder-part" id="changes" aria-labelledby="changes-title">
        <h2 id="changes-title">Will something you use stop working?</h2>
        <p className="finder-part__intro">Known shutdowns and price rises, the next one first, with what to move to.</p>
        <ChangeChecker />
      </section>

      <section className="container finder-part" id="guide" aria-labelledby="guide-title">
        <h2 id="guide-title">Understand the terms</h2>
        <dl className="finder-terms">
          {TERMS.map(({ term, brief, depth }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>
                <strong>{brief}</strong>
              </dd>
              <dd>{depth}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container finder-part" id="method" aria-labelledby="method-title">
        <h2 id="method-title">How the picks are made</h2>
        <div className="finder-method">
          <div>
            <p>
              For text, the rules are the same for every maker. <strong>Best quality</strong> takes the highest independent score. <strong>Lowest cost</strong> takes the lowest price at or above a minimum score for the job. <strong>Good balance</strong> does the same with a higher score. For hosted APIs, budget and a free-tier requirement filter first using paid list prices, not free quotas. If nothing fits the budget, you see the lowest-priced match and a warning. For self-hosting, we give a shortlist of open-weight candidates and a separate infrastructure calculator; API prices never determine the self-hosted pick or budget.
            </p>
            <p>
              <strong>The price does not include thinking</strong>, because makers do not publish how much a model will think about your work. The scores were earned with heavy thinking, so a pick can cost more than its estimate. That is why each pick also shows what a hard test task really cost, and why a model that reaches a similar score for much less is suggested next to it.
            </p>
            <p>
              The minimum general scores for each job are editorial screening thresholds, not coding, agent, or research benchmark scores. A new score of a point or two can change a pick. Use the task comparison with your measured success rates and total test costs to choose on evidence for your workload. It is not a published benchmark. The order for images, video and audio is our judgement too, because no single score covers those models. No maker pays to be listed. The list is a selection, not every model on the market.
            </p>
            <p>
              Prices for Mistral, Meta and single GPT Image pictures, and the image ranking, come from published reports that agreed with each other. The other prices, the scores and the dates come from the pages below. Prices and dates change, so confirm them before you commit.
            </p>
          </div>
          <div>
            <h3>Sources, checked {CHECKED_LABEL}</h3>
            <ul>
              {SOURCES.map(({ label, href, covers }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                  : {covers}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="finder-part__back">
          <Link className="inline-link" href={TOOLS_PATH}>
            All AI tools
          </Link>
        </p>
      </section>
      <HubAbout />
    </main>
  );
}
