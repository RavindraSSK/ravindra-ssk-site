import Link from "next/link";

import { displayTitle, highlight, type HubEntry } from "@/lib/hub-search";
import { HUB_SECTIONS } from "@/lib/ssk-ai/hub-sections";

function Marked({ text, query, fuzzy }: { text: string; query: string; fuzzy: boolean }) {
  if (!query) return text;
  return highlight(text, query, fuzzy).map((part, index) =>
    part.hit ? <mark key={index}>{part.text}</mark> : <span key={index}>{part.text}</span>,
  );
}

/** One story in a list: date, headline and first line, then its edition and topics. */
export function StoryRow({
  entry,
  query = "",
  fuzzy = false,
  topicNames,
}: {
  entry: HubEntry;
  /** The search to mark in the text, if there is one. */
  query?: string;
  fuzzy?: boolean;
  topicNames: ReadonlyMap<string, string>;
}) {
  // A monthly development is dated by its month, not by the day it is sorted under.
  const monthOnly = !/\d,/.test(entry.dateLabel);
  return (
    <li className="hub-row" data-hub-section={entry.section}>
      <time className="hub-row__date" dateTime={monthOnly ? undefined : entry.date}>
        {entry.dateLabel}
      </time>
      <div className="hub-row__main">
        <h3 className="hub-row__title">
          <Link href={entry.href} prefetch={false}>
            <Marked text={displayTitle(entry.title)} query={query} fuzzy={fuzzy} />
          </Link>
        </h3>
        {entry.summary ? (
          <p className="hub-row__summary">
            <Marked text={entry.summary} query={query} fuzzy={fuzzy} />
          </p>
        ) : null}
      </div>
      <p className="hub-row__meta">
        <span className="hub-row__edition">
          <span className="sr-only">{HUB_SECTIONS.find(({ id }) => id === entry.section)?.name}: </span>
          {entry.edition}
        </span>
        <span className="hub-row__topics">{entry.topics.map((topic) => topicNames.get(topic)).join(", ")}</span>
      </p>
    </li>
  );
}
