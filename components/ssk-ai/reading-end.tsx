import Link from "next/link";
import type { ReactNode } from "react";

import { ContinueReading } from "@/components/reader/continue-reading";
import { ReaderFeedback } from "@/components/reader/reader-feedback";
import { ShareBar } from "@/components/reader/share-bar";
import { LinkedInSubscribe } from "@/components/ssk-ai/linkedin-subscribe";
import type { ReadNext } from "@/lib/reader";

/** Everything after the text, always in this order: feedback, share, previous and next, more to read, subscribe. */
export function ReadingEnd({
  path,
  title,
  noun,
  previous,
  next,
  more = [],
  heading,
  children,
  back,
}: {
  path: string;
  title: string;
  /** "edition", "review", "guide". */
  noun: string;
  previous?: ReadNext;
  next?: ReadNext;
  more?: ReadNext[];
  /** Title of the list of more to read. */
  heading?: string;
  /** A block of its own kind between next and subscribe, such as a month's four weeks. */
  children?: ReactNode;
  back: readonly { href: string; label: string }[];
}) {
  return (
    <div className="hub-end">
      <div className="container">
        <div className="hub-end__respond">
          <ReaderFeedback path={path} noun={noun} />
          <ShareBar path={path} title={title} />
        </div>
        <ContinueReading seriesLabel={noun} previous={previous} next={next} more={more} heading={heading} />
        {children}
        <div className="hub-end__last">
          <p className="hub-end__back">
            {back.map(({ href, label }) => (
              <Link href={href} key={href}>
                {label}
              </Link>
            ))}
          </p>
          <LinkedInSubscribe />
        </div>
      </div>
    </div>
  );
}
