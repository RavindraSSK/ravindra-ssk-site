import type { ReactNode } from "react";
import Link from "next/link";

import { LinkedInSubscribe } from "@/components/ssk-ai/linkedin-subscribe";
import { daysInMonth } from "@/lib/ssk-ai/schedule";

/** The parts the hub's section pages share: opening, list heading, rows and closing. */

/** Name, one plain sentence, one count. The section bar above already says where the reader is. */
export function HubOpening({ title, line, count }: { title: string; line: string; count: string }) {
  return (
    <header className="hub-open hub-open--section">
      <div className="container">
        <h1 className="hub-masthead__title">{title}</h1>
        <div className="hub-open__lines">
          <p className="hub-open__line">{line}</p>
          <p className="hub-open__count">{count}</p>
        </div>
      </div>
    </header>
  );
}

export function HubListHead({ id, title, status }: { id: string; title: string; status: string }) {
  return (
    <div className="hub-stories__head">
      <h2 id={id} className="hub-heading">
        {title}
      </h2>
      <p className="hub-stories__status">{status}</p>
    </div>
  );
}

/** One edition, article or review in a list. The whole row opens it; the title is its only link. */
export function HubItem({
  href,
  media,
  title,
  heading: Heading = "h3",
  summary,
  strong,
  details,
}: {
  href: string;
  /** A decorative picture (empty alt) or a `HubPanel`. */
  media: ReactNode;
  title: string;
  heading?: "h3" | "h4";
  summary?: string;
  /** The first, heavier part of the meta column. */
  strong: string;
  details: readonly string[];
}) {
  return (
    <li className="hub-row hub-row--media">
      <div className="hub-row__media">{media}</div>
      <div className="hub-row__main">
        <Heading className="hub-row__title">
          <Link href={href} prefetch={false}>
            {title}
          </Link>
        </Heading>
        {summary ? <p className="hub-row__summary">{summary}</p> : null}
      </div>
      <p className="hub-row__meta">
        <span className="hub-row__edition">{strong}</span>
        {details.map((detail) => (
          <span key={detail}>{detail}</span>
        ))}
      </p>
    </li>
  );
}

const CELL = 10;

/**
 * Stands in for artwork: the month's own calendar on a flat field of the section color,
 * with the days it covers filled in. Decorative; the row or lead beside it says the same.
 */
export function HubPanel({ month, days, title, detail }: {
  /** "2026-10" */
  month: string;
  /** First and last day covered; the whole month when left out. */
  days?: readonly [number, number];
  title: string;
  detail: string;
}) {
  const [year, number] = month.split("-").map(Number);
  const total = daysInMonth(year, number);
  const [from, to] = days ?? [1, total];
  const offset = new Date(Date.UTC(year, number - 1, 1)).getUTCDay();

  return (
    <span className="hub-panel" aria-hidden="true">
      <svg className="hub-panel__days" viewBox={`0 0 ${7 * CELL - 2} ${6 * CELL - 2}`} focusable="false">
        {Array.from({ length: total }, (_, index) => {
          const place = offset + index;
          const covered = index + 1 >= from && index + 1 <= to;
          return (
            <rect
              key={index}
              x={(place % 7) * CELL}
              y={Math.floor(place / 7) * CELL}
              width={CELL - 2}
              height={CELL - 2}
              rx={1.2}
              opacity={covered ? 1 : 0.35}
            />
          );
        })}
      </svg>
      <span className="hub-panel__text">
        <span className="hub-panel__title">{title}</span>
        <span className="hub-panel__detail">{detail}</span>
      </span>
    </span>
  );
}

/** Who publishes this, and where to subscribe. The last thing on the hub home and every section page. */
export function HubAbout() {
  return (
    <section className="hub-about" aria-label="About SSK AI Hub">
      <div className="container hub-about__inner">
        <p>
          SSK AI Hub is an independent AI publication, founded and edited by <Link href="/about">Ravindra SSK</Link>.
        </p>
        <LinkedInSubscribe />
      </div>
    </section>
  );
}
