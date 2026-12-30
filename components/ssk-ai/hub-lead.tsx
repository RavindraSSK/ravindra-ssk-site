import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { displayTitle } from "@/lib/hub-search";
import { broadcastPath } from "@/lib/ssk-ai/broadcast";
import { getIssuePath, isEditorialImageAvailable, type SskAiIssue } from "@/lib/ssk-ai";

/**
 * The newest edition, on the hub home and on Tech News: its cover beside its contents,
 * every headline a link to that story. `titleId` keeps each page's older heading anchor.
 * It sits on the solid field on Tech News, and on the page below the hub home's own field.
 */
export function LeadEdition({ issue, titleId, onField = false }: { issue: SskAiIssue; titleId: string; onField?: boolean }) {
  const path = getIssuePath(issue);
  const cover = issue.hero && isEditorialImageAvailable(issue.hero.src) ? issue.hero : null;
  const briefs = issue.briefs?.items.length ?? 0;

  return (
    <section
      className={`hub-lead${cover ? "" : " hub-lead--plain"}${onField ? " hub-field" : ""}`}
      aria-labelledby={titleId}
    >
      <div className="container hub-lead__grid">
        <div className="hub-lead__story">
          {cover ? (
            // The title link below goes to the same page, so the picture stays out of the tab order.
            <Link className="hub-lead__media" href={path} aria-hidden="true" tabIndex={-1}>
              <Image
                src={cover.src}
                alt=""
                width={cover.width}
                height={cover.height}
                sizes="(max-width: 899px) 100vw, 680px"
                preload
                loading="eager"
                fetchPriority="high"
              />
            </Link>
          ) : null}
          <p className="hub-lead__edition">
            <strong>Latest edition</strong> <span>{issue.edition.periodLabel}</span>
          </p>
          <h2 id={titleId} className="hub-lead__title">
            <Link href={path}>{issue.heading ?? displayTitle(issue.cardTitle)}</Link>
          </h2>
          {cover ? null : <p className="hub-lead__theme">{issue.theme}</p>}
          <div className="hub-lead__actions">
            <Link className="hub-button" href={path}>Read this edition</Link>
            {(issue.stories?.length || issue.briefs?.items.length) ? <Link className="hub-lead__quiet" href={broadcastPath(issue.slug)}>Listen to this edition</Link> : null}
          </div>
        </div>
        <div className="hub-lead__contents">
          <h3 className="hub-lead__label">In this edition</h3>
          <ol className="hub-contents">
            {(issue.stories ?? []).map((story) => (
              <li key={story.id}>
                <Link href={`${path}#${story.id}`} prefetch={false}>
                  {story.headline}
                </Link>
              </li>
            ))}
          </ol>
          {briefs > 0 ? (
            <Link className="hub-lead__briefs" href={`${path}#ssk-briefs-title`} prefetch={false}>
              Plus {briefs} short {briefs === 1 ? "brief" : "briefs"}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** The lead item of the other sections, on the same band: a picture beside its title, summary and one button. */
export function LeadItem({
  titleId,
  href,
  media,
  label,
  detail,
  title,
  action,
  children,
}: {
  titleId: string;
  href: string;
  media: ReactNode;
  /** In the accent color, like "Latest review". */
  label: string;
  /** Right after the label: a date or a length. */
  detail: string;
  title: string;
  /** The button, and at most one quieter link. */
  action: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="hub-lead hub-lead--split hub-field" aria-labelledby={titleId}>
      <div className="container hub-lead__grid">
        <Link className="hub-lead__media" href={href} aria-hidden="true" tabIndex={-1}>
          {media}
        </Link>
        <div className="hub-lead__story">
          <p className="hub-lead__edition">
            <strong>{label}</strong> <span>{detail}</span>
          </p>
          <h2 id={titleId} className="hub-lead__title">
            <Link href={href}>{title}</Link>
          </h2>
          {children}
          <div className="hub-lead__actions">{action}</div>
        </div>
      </div>
    </section>
  );
}
