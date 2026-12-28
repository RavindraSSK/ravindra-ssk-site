import Link from "next/link";

import { AmieVisual } from "@/components/ssk-ai/amie-visual";
import { DataTable } from "@/components/ssk-ai/data-table";
import { Development, Labelled } from "@/components/ssk-ai/development";
import { MonthWeeks } from "@/components/ssk-ai/month-weeks";
import { WhatWeCanBuild } from "@/components/ssk-ai/projects";
import { ReadingEnd } from "@/components/ssk-ai/reading-end";
import { ReadingFrame } from "@/components/ssk-ai/reading-frame";
import { getReviewNeighbours } from "@/lib/reader";
import { canonicalizeInternalHref, getMonthKey, getMonthlyPath, TECH_NEWS } from "@/lib/ssk-ai";
import { developmentAnchor } from "@/lib/ssk-ai/anchors";
import { minutesOf, type ContentsItem } from "@/lib/ssk-ai/reading";
import { MONTHLY_PATH } from "@/lib/ssk-ai/standalone-pages";
import type { MonthlyCapsule, SskAiIssue } from "@/lib/ssk-ai/types";

/**
 * The month-in-review layout: a plain-language recap for readers who did not follow every
 * weekly edition. The weeklies remain the technical record: each development links back
 * into one of them, or to its primary source when it fell outside the weekly windows.
 */
function monthName(isoDate: string, offset = 0) {
  const date = new Date(`${isoDate.slice(0, 7)}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
}

/** "4 weekly editions, 44 stories reported, 10 developments selected" */
export const statsLine = (stats: readonly { value: string; label: string }[]) =>
  stats.map(({ value, label }) => `${value} ${label}`).join(", ");

function contentsOf(monthly: MonthlyCapsule, issue: SskAiIssue, thisMonth: string, nextMonth: string): ContentsItem[] {
  const after: [string, string | false | undefined][] = [
    ["ssk-monthly-score", monthly.scorecard?.heading],
    ["ssk-monthly-weekend", monthly.weekendTests?.heading],
    ["ssk-monthly-noise", monthly.noise?.heading],
    ["ssk-monthly-late", monthly.lateSignal?.heading],
    ["ssk-monthly-big", `What ${thisMonth} added up to`],
    ["ssk-monthly-watch", Boolean(monthly.watchlist?.length) && `What to watch in ${nextMonth}`],
    ["ssk-monthly-question", monthly.readerQuestion?.heading],
    ["ssk-build-title", Boolean(issue.projects?.length) && "What Can We Build?"],
  ];
  return [
    ...monthly.developments.map(({ name }, index) => ({ id: developmentAnchor(name), title: name, number: index + 1 })),
    ...after.flatMap(([id, title]) => (title ? [{ id, title }] : [])),
  ];
}

export function MonthlyCapsulePage({ issue, monthly }: { issue: SskAiIssue; monthly: MonthlyCapsule }) {
  const thisMonth = monthName(issue.edition.periodStart);
  const nextMonth = monthName(issue.edition.periodStart, 1);

  const text = (
    <>
      <section className="hub-opening" aria-label="Introduction">
        {monthly.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 40)}>{paragraph}</p>
        ))}
      </section>

      {monthly.lanes || monthly.flow || monthly.readThree ? (
        <section className="hub-howto" aria-label="How to read this review">
          {monthly.lanes ? (
            <ul className="hub-lanes list-reset" aria-label="Reader lanes">
              {monthly.lanes.map((lane) => (
                <li key={lane.label}>
                  <strong className="hub-lane">{lane.label}</strong> <span>{lane.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {monthly.flow ? (
            <>
              <p className="hub-label">{monthly.flow.heading}</p>
              <ol className="hub-flow list-reset">
                {monthly.flow.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </>
          ) : null}
          {monthly.readThree ? (
            <>
              <h2 className="hub-minor">{monthly.readThree.heading}</h2>
              <ul className="hub-lanes list-reset">
                {monthly.readThree.items.map((item) => (
                  <li key={item.audience}>
                    <span className="hub-label">{item.audience}</span>{" "}
                    <span>
                      <strong>{item.name}</strong> — {item.why}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      ) : null}

      <section className="hub-part" aria-labelledby="ssk-monthly-devs">
        <p className="hub-kicker">The month, distilled</p>
        <h2 id="ssk-monthly-devs">
          The {monthly.developments.length} developments that defined {thisMonth}
        </h2>
        {monthly.developments.map((dev, index) => (
          <Development key={dev.name} id={developmentAnchor(dev.name)} number={index + 1} name={dev.name} lane={dev.lane}>
            <Labelled label="What happened">{dev.whatHappened}</Labelled>
            <Labelled label="Why it matters">{dev.whyItMatters}</Labelled>
            {dev.pictureThis ? <Labelled label="Picture this — a proposed example">{dev.pictureThis}</Labelled> : null}
            {dev.take ? <Labelled label="SSK AI Hub take">{dev.take}</Labelled> : null}
            {dev.tryThis ? <Labelled label="Try this (a proposal)">{dev.tryThis}</Labelled> : null}
            {dev.inSimpleWords ? <Labelled label="In simple words">{dev.inSimpleWords}</Labelled> : null}
            <p className="hub-dev__read">
              {dev.read.href.startsWith("/") ? (
                <Link href={canonicalizeInternalHref(dev.read.href)}>{dev.read.label}</Link>
              ) : (
                <a href={dev.read.href} rel="noopener noreferrer">
                  {dev.read.label}
                </a>
              )}
            </p>
          </Development>
        ))}
      </section>

      {monthly.capsule ? (
        <section className="hub-capsule" aria-label="The month at a glance, as one graphic">
          <AmieVisual visual={monthly.capsule} sizes="(max-width: 1099px) 100vw, 704px" />
        </section>
      ) : null}

      {monthly.scorecard ? (
        <section className="hub-part" aria-labelledby="ssk-monthly-score">
          <h2 id="ssk-monthly-score">{monthly.scorecard.heading}</h2>
          <DataTable
            labelledBy="ssk-monthly-score"
            columns={["Category", "Pick", "Why it stood out"]}
            rows={monthly.scorecard.rows.map(({ category, pick, why }) => ({ key: category, cells: [category, pick, why] }))}
          />
        </section>
      ) : null}

      {monthly.weekendTests ? (
        <section className="hub-part" aria-labelledby="ssk-monthly-weekend">
          <h2 id="ssk-monthly-weekend">{monthly.weekendTests.heading}</h2>
          <ol className="hub-tests list-reset">
            {monthly.weekendTests.items.map((item, index) => (
              <li key={item.title}>
                <span className="hub-tests__number" aria-hidden="true">
                  {index + 1}
                </span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
          <p>These are proposed exercises, not tests we ran or results we are claiming.</p>
        </section>
      ) : null}

      {monthly.noise ? (
        <section className="hub-part" aria-labelledby="ssk-monthly-noise">
          <h2 id="ssk-monthly-noise">{monthly.noise.heading}</h2>
          {monthly.noise.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
          <ul>
            {monthly.noise.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="hub-lede">{monthly.noise.closing}</p>
        </section>
      ) : null}

      {monthly.lateSignal ? (
        <section className="hub-part" aria-labelledby="ssk-monthly-late">
          <p className="hub-kicker">Late-month signal</p>
          <h2 id="ssk-monthly-late">{monthly.lateSignal.heading}</h2>
          {monthly.lateSignal.body.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
          <p>
            <strong>{monthly.lateSignal.watch}</strong>
          </p>
          {monthly.lateSignal.source ? (
            <p>
              <a href={monthly.lateSignal.source.href} rel="noopener noreferrer">
                {monthly.lateSignal.source.label}
              </a>
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="hub-part" aria-labelledby="ssk-monthly-big">
        <p className="hub-kicker">The big picture</p>
        <h2 id="ssk-monthly-big">What {thisMonth} added up to</h2>
        <p className="hub-lede">{monthly.bigPicture.thesis}</p>
        <p>{monthly.bigPicture.body}</p>
      </section>

      {monthly.watchlist && monthly.watchlist.length > 0 ? (
        <section className="hub-part" aria-labelledby="ssk-monthly-watch">
          <p className="hub-kicker">Looking ahead</p>
          <h2 id="ssk-monthly-watch">What to watch in {nextMonth}</h2>
          {monthly.watchlist.map((item) => (
            <div className="hub-block" key={item.theme}>
              <h3>{item.theme}</h3>
              <p>{item.note}</p>
            </div>
          ))}
        </section>
      ) : null}

      {monthly.readerQuestion ? (
        <section className="hub-part" aria-labelledby="ssk-monthly-question">
          <p className="hub-kicker">Your turn</p>
          <h2 id="ssk-monthly-question">{monthly.readerQuestion.heading}</h2>
          <p>{monthly.readerQuestion.intro}</p>
          <ul>
            {monthly.readerQuestion.options.map((option) => (
              <li key={option.label}>
                <strong>{option.label}</strong> {option.text}
              </li>
            ))}
          </ul>
          <p>{monthly.readerQuestion.after}</p>
        </section>
      ) : null}

      {issue.projects && issue.projects.length > 0 ? <WhatWeCanBuild issue={issue} /> : null}
    </>
  );

  return (
    <ReadingFrame
      section={{ name: "Monthly Reviews", path: MONTHLY_PATH }}
      date={{ iso: issue.datePublished, label: issue.dateLabel }}
      title={issue.title}
      meta={[`Vol. ${issue.edition.volume}, Month in Review`, issue.edition.periodLabel, `${minutesOf(text)}\u00a0min\u00a0read`]}
      theme={issue.theme}
      hero={issue.hero}
      covers={{ month: getMonthKey(issue) }}
      contents={{
        items: contentsOf(monthly, issue, thisMonth, nextMonth),
        heading: "In this review",
        notes: [statsLine(monthly.atAGlance)],
        unit: "developments",
      }}
      end={
        <ReadingEnd
          path={getMonthlyPath(issue)}
          title={issue.title}
          noun="review"
          {...getReviewNeighbours(getMonthKey(issue))}
          back={[
            { href: MONTHLY_PATH, label: "Back to all Monthly Reviews" },
            { href: TECH_NEWS.path, label: `Weekly editions on ${TECH_NEWS.name}` },
          ]}
        >
          <MonthWeeks id="ssk-monthly-weeks" month={getMonthKey(issue)} name={thisMonth} />
        </ReadingEnd>
      }
    >
      {text}
    </ReadingFrame>
  );
}
