import Link from "next/link";
import type { ReactNode } from "react";

import { AmieVisual } from "@/components/ssk-ai/amie-visual";
import { HubMark } from "@/components/ssk-ai/hub-section-page";
import { ReadingContents } from "@/components/ssk-ai/reading-contents";
import { VersionBoot, VersionSwitch } from "@/components/ssk-ai/reading-version";
import { SSK_AI_HUB } from "@/lib/ssk-ai";
import type { ContentsItem } from "@/lib/ssk-ai/reading";
import type { EditorialImageVisual } from "@/lib/ssk-ai/types";

/** The one line under a title: parts of text, some of them dates, with a dot between them. */
export function MetaLine({ parts, className }: { parts: readonly ReactNode[]; className: string }) {
  return (
    <p className={className}>
      {parts.map((part, index) => (
        <span key={index}>
          {index > 0 ? <span aria-hidden="true"> · </span> : null}
          {part}
        </span>
      ))}
    </p>
  );
}

/**
 * The page every weekly edition, monthly review and Tech Content article shares: an opening
 * on the field, then the text with its contents beside it (a bar on narrow screens), then
 * the end of the page across the full width.
 */
export function ReadingFrame({
  section,
  date,
  title,
  meta,
  theme,
  hero,
  figure,
  covers,
  times,
  actions,
  contents,
  after,
  end,
  children,
}: {
  section: { name: string; path: string };
  date?: { iso: string; label: string };
  title: string;
  /** Edition, period, reading time. */
  meta: readonly ReactNode[];
  theme: string;
  hero?: EditorialImageVisual;
  /** Anything else in the picture's place. */
  figure?: ReactNode;
  /** Without a picture: the days covered, drawn as the hub's calendar mark. */
  covers?: { month: string; days?: readonly [number, number] };
  /** With both reading times, the reader can choose the short version. */
  times?: { full: number; short: number | null };
  actions?: ReactNode;
  contents: { items: readonly ContentsItem[]; heading: string; note?: string; unit: string };
  /** Part of the article that needs the full width, below the text and its contents. */
  after?: ReactNode;
  end: ReactNode;
  children: ReactNode;
}) {
  const short = times?.short ?? null;
  const picture = hero ? (
    <AmieVisual visual={hero} sizes="(max-width: 1099px) 100vw, 690px" priority />
  ) : (
    figure
  );
  const side = picture ? "" : covers ? " hub-cover__grid--mark" : " hub-cover__grid--plain";

  return (
    <main id="main-content" className="page-shell ssk-page hub-page hub-read">
      {short ? <VersionBoot /> : null}
      <article>
        <header className="hub-field hub-cover">
          <div className="container">
            <nav className="hub-crumbs" aria-label="Breadcrumb">
              <Link href={SSK_AI_HUB.path}>{SSK_AI_HUB.name}</Link>
              <span aria-hidden="true"> / </span>
              <Link href={section.path}>{section.name}</Link>
              {date ? (
                <>
                  <span aria-hidden="true"> / </span>
                  <time dateTime={date.iso}>{date.label}</time>
                </>
              ) : null}
            </nav>
            <h1 className="hub-cover__title">{title}</h1>
            <MetaLine className="hub-cover__meta" parts={meta} />
            <div className={`hub-cover__grid${side}`}>
              <p className="hub-cover__theme">{theme}</p>
              {picture ? <div className="hub-cover__picture">{picture}</div> : null}
              {!picture && covers ? <HubMark className="hub-cover__mark" {...covers} /> : null}
              {short || actions ? (
                <div className="hub-cover__actions">
                  {times && short ? <VersionSwitch full={times.full} short={short} /> : null}
                  {actions}
                </div>
              ) : null}
              <span className="hub-cover__wire" aria-hidden="true" />
            </div>
          </div>
        </header>
        <div className="hub-read__layout">
          <ReadingContents {...contents} />
          <div className="hub-read__text" data-reading="">
            {children}
          </div>
        </div>
        {after}
      </article>
      {end}
    </main>
  );
}
