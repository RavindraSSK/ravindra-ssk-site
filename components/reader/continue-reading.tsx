import Link from "next/link";

import type { ReadNext } from "@/lib/reader";

/**
 * End-of-article navigation: previous / next in the same series, then a short "Keep reading"
 * list. Deliberately a compact list rather than a card grid.
 */
export function ContinueReading({
  previous,
  next,
  more,
  seriesLabel,
  heading = "Keep reading",
}: {
  previous?: ReadNext;
  next?: ReadNext;
  more: ReadNext[];
  seriesLabel: string;
  heading?: string;
}) {
  if (!previous && !next && !more.length) return null;

  return (
    <nav className="continue-reading" aria-label="Continue reading">
      {previous || next ? (
        <div className="continue-reading__pager">
          {previous ? (
            <Link className="continue-reading__step continue-reading__step--prev" href={previous.href}>
              <span className="continue-reading__dir">
                <span aria-hidden="true">←</span> Previous {seriesLabel}
              </span>
              <span className="continue-reading__title">{previous.title}</span>
              {previous.line ? <span className="continue-reading__line">{previous.line}</span> : null}
              {previous.meta ? <span className="continue-reading__meta">{previous.meta}</span> : null}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="continue-reading__step continue-reading__step--next" href={next.href}>
              <span className="continue-reading__dir">
                Next {seriesLabel} <span aria-hidden="true">→</span>
              </span>
              <span className="continue-reading__title">{next.title}</span>
              {next.line ? <span className="continue-reading__line">{next.line}</span> : null}
              {next.meta ? <span className="continue-reading__meta">{next.meta}</span> : null}
            </Link>
          ) : null}
        </div>
      ) : null}

      {more.length ? (
        <div className="continue-reading__more">
          <h2 className="continue-reading__heading" id="related-h">
            {heading}
          </h2>
          <ul className="list-reset">
            {more.map((item) => (
              <li key={item.href}>
                <Link className="continue-reading__item" href={item.href}>
                  <span className="continue-reading__kicker">{item.kicker}</span>
                  <span className="continue-reading__title">{item.title}</span>
                  {item.line ? <span className="continue-reading__line">{item.line}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}
