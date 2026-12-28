import Link from "next/link";
import type { ReactNode } from "react";

import { LinkedInSubscribe } from "@/components/ssk-ai/linkedin-subscribe";
import type { HubSectionId } from "@/lib/hub-search";
import { HUB_PATH } from "@/lib/ssk-ai/hub-sections";

/**
 * The parts shared by the four section pages (Tech News, Tech Content, Monthly Reviews,
 * Tools): a compact heading, one lead item, then plain rows. The lead uses the hub home's
 * `.hub-lead` styles, so every section opens the same way in its own color.
 */

export function HubIndexHead({
  title,
  tagline,
  search,
}: {
  title: string;
  tagline: string;
  /** Adds a link to the hub search, already filtered to this section. */
  search?: { section: HubSectionId; label: string };
}) {
  return (
    <header className="hub-index__head">
      <div className="container hub-index__head-inner">
        <h1 className="hub-masthead__title">{title}</h1>
        <p className="hub-masthead__tagline">{tagline}</p>
        {search ? (
          <p className="hub-index__search hub-needs-js">
            <Link href={`${HUB_PATH}?section=${search.section}`}>{search.label}</Link>
          </p>
        ) : null}
      </div>
    </header>
  );
}

export function HubItem({
  href,
  title,
  label,
  summary,
  count,
  media,
  level = 3,
}: {
  href: string;
  title: string;
  /** Date, kind or both, above the title. */
  label: string;
  summary?: string;
  count?: string;
  media?: ReactNode;
  level?: 3 | 4;
}) {
  const Heading = level === 3 ? "h3" : "h4";
  return (
    <li className={media ? "hub-item hub-item--media" : "hub-item"}>
      {media ? (
        <div className="hub-item__media" aria-hidden="true">
          {media}
        </div>
      ) : null}
      <div className="hub-item__text">
        <p className="hub-item__label">{label}</p>
        <Heading className="hub-item__title">
          <Link href={href}>{title}</Link>
        </Heading>
        {summary ? <p className="hub-item__summary">{summary}</p> : null}
      </div>
      {count ? <p className="hub-item__count">{count}</p> : null}
    </li>
  );
}

export function HubSubscribe() {
  return (
    <section className="hub-about" aria-label="Newsletter">
      <div className="container">
        <LinkedInSubscribe />
      </div>
    </section>
  );
}
