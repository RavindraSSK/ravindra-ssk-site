"use client";

import { ListTree, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { followHash, onSamePageLink, landingLine } from "@/components/ssk-ai/reading-links";
import type { ContentsItem } from "@/lib/ssk-ai/reading";

type Place = {
  /** Index of the item being read; -1 before the first one. */
  current: number;
  /** The item whose second line shows in the column. It waits while the pointer is over the list. */
  open: number;
  /** The opening is out of view, so the bar for narrow screens shows. */
  past: boolean;
};

/** With more numbered items than this, the opening on a narrow screen shows the first few. */
const LONG_LIST = 7;
const FIRST_FEW = 5;
const PROGRESS_STEPS = 1000;
const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** One geometry for both scroll-to-progress and progress-to-scroll. */
function readingRange(text: HTMLElement) {
  const line = landingLine() + 48;
  const area = text.getBoundingClientRect();
  const start = window.scrollY + area.top - line;
  const distance = Math.max(0, area.height - (window.innerHeight - line));
  return { line, area, start, distance };
}

/**
 * The contents list, drawn as the circuit trace: every item is a ring on the wire, and the
 * wire fills up to where the reader is. The filled part of the item being read is `--p`
 * (0 to 1), set on the element while scrolling; everything else is `data-state`.
 */
function Trail({ items, numbered, current = -1, open, listRef, onChoose }: {
  items: readonly ContentsItem[];
  /** Shows the numbers the items carry on the page. */
  numbered: boolean;
  current?: number;
  open?: number;
  listRef?: RefObject<HTMLOListElement | null>;
  onChoose?: () => void;
}) {
  // Only the stories have a number; the rest of the page hangs on a branch of the wire.
  const branch = items.findIndex((item) => item.number === undefined);
  return (
    <ol className={numbered ? "hub-trail__list hub-trail__list--numbered" : "hub-trail__list"} ref={listRef}>
      {items.map((item, index) => (
        <li
          key={item.id}
          className={item.number === undefined ? "hub-trail__item hub-trail__item--after" : "hub-trail__item"}
          data-state={index < current ? "read" : index === current ? "now" : undefined}
          data-open={index === open || undefined}
          data-last={index === branch - 1 || undefined}
        >
          {index === branch ? (
            <svg className="hub-trail__turn" viewBox="0 0 13 20" aria-hidden="true" focusable="false">
              <path d="M1.5 0V6L11.5 11.8V20" />
            </svg>
          ) : null}
          <a href={`#${item.id}`} aria-current={index === current ? "location" : undefined} onClick={onChoose}>
            {numbered && item.number ? <span className="hub-trail__number">{item.number}</span> : null}
            {/* The bold copy only holds the room, so a title never re-wraps when it becomes current. */}
            <span className="hub-trail__title" data-title={item.title}>
              <span>{item.title}</span>
            </span>
            {item.note ? <span className="hub-trail__note">{item.note}</span> : null}
          </a>
          {items[index + 1]?.group ? <p className="hub-trail__group">{items[index + 1].group}</p> : null}
        </li>
      ))}
    </ol>
  );
}

export function ReadingContents({ items, heading, notes = [], unit }: {
  items: readonly ContentsItem[];
  heading: string;
  /** Quiet lines under the heading. */
  notes?: readonly string[];
  /** What is counted. The sections of an article have no number of their own on the page. */
  unit: "stories" | "developments" | "sections";
}) {
  const [place, setPlace] = useState<Place>({ current: -1, open: -1, past: false });
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const sheetList = useRef<HTMLOListElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);

  const main = items.filter((item) => item.number !== undefined);
  const total = main.length;
  const long = total > LONG_LIST;
  const numbered = unit !== "sections";
  // "3 of 14" beside "1. The state of the market" would be two numbers for one thing.
  const counted = numbered || !main.some(({ title }) => /^\d+\.\s/.test(title));
  const { current } = place;
  const item = items[current];

  const measure = useCallback(() => {
    const column = nav.current;
    const strip = bar.current;
    const text = column?.parentElement?.querySelector<HTMLElement>("[data-reading]");
    if (!column || !strip || !text) return;
    const { line, area, start, distance } = readingRange(text);
    const tops = items.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
    const current = tops.findLastIndex((top) => top <= line);
    const from = current < 0 ? area.top : tops[current];
    const to = tops[current + 1] ?? area.bottom;
    const part = to > from ? clamp((line - from) / (to - from)) : 0;
    const whole = distance > 0 ? clamp((window.scrollY - start) / distance) : 0;

    column.style.setProperty("--lead", String(current < 0 ? part : 1));
    for (const each of [list.current, sheetList.current]) {
      (each?.children[current] as HTMLElement | undefined)?.style.setProperty("--p", String(part));
    }
    strip.style.setProperty("--whole", String(whole));
    if (slider.current) {
      slider.current.value = String(Math.round(whole * PROGRESS_STEPS));
      slider.current.disabled = distance <= 0;
      slider.current.setAttribute("aria-valuetext", `${Math.round(whole * 100)}% of article`);
    }
    // On a narrow screen the list closes the opening, and the text begins right below it.
    const top = parseFloat(getComputedStyle(strip).top);
    const past = area.top <= line + 1 && area.bottom > top + strip.offsetHeight;
    const held = column.matches(":hover");
    setPlace((old) => {
      const shown = held ? old.open : current;
      return old.current === current && old.open === shown && old.past === past ? old : { current, open: shown, past };
    });
  }, [items]);

  // A native range handles touch, mouse and keyboard. An instant scroll keeps the article
  // attached to the thumb, rather than queuing smooth scroll animations during a drag.
  const seek = (value: number) => {
    const text = nav.current?.parentElement?.querySelector<HTMLElement>("[data-reading]");
    if (!text) return;
    const { start, distance } = readingRange(text);
    window.scrollTo({ top: start + clamp(value / PROGRESS_STEPS) * distance, behavior: "instant" });
    measure();
  };

  useLayoutEffect(() => {
    let frame = 0;
    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Images, folded parts and the short version all change where things are.
    const observer = new ResizeObserver(schedule);
    const text = nav.current?.parentElement;
    if (text) observer.observe(text);
    // The page may arrive in the middle of the text before the header has its final height.
    const header = document.querySelector(".site-header");
    if (header) observer.observe(header);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, [measure]);

  // Every same-page link on the page, wherever it is, opens what it points at and takes focus there.
  useEffect(() => {
    followHash();
    document.addEventListener("click", onSamePageLink);
    window.addEventListener("hashchange", followHash);
    return () => {
      document.removeEventListener("click", onSamePageLink);
      window.removeEventListener("hashchange", followHash);
    };
  }, []);

  // A long list scrolls inside itself; the current item stays in view.
  useEffect(() => {
    const column = nav.current;
    const row = list.current?.children[current] as HTMLElement | undefined;
    if (!column || column.scrollHeight <= column.clientHeight) return;
    if (!row) {
      column.scrollTop = 0;
      return;
    }
    const top = row.getBoundingClientRect().top - column.getBoundingClientRect().top;
    if (top > column.clientHeight * 0.2 && top + row.offsetHeight < column.clientHeight * 0.75) return;
    // Start the view on a whole item, about a third of the way above the current one.
    const rows = [...(list.current?.children ?? [])] as HTMLElement[];
    const first = rows.find((each) => row.offsetTop - each.offsetTop <= column.clientHeight * 0.35) ?? row;
    column.scrollTo({
      top: first === rows[0] ? 0 : column.scrollTop + first.getBoundingClientRect().top - column.getBoundingClientRect().top,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [current]);

  // The sheet opens on the part that is being read.
  useEffect(() => {
    if (!open) return;
    sheet.current?.showModal();
    measure();
    sheet.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
  }, [open, measure]);

  // Above 1100px the column takes over.
  useEffect(() => {
    const wide = matchMedia("(min-width: 1100px)");
    const close = () => sheet.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <>
      <nav className={long ? "hub-trail hub-trail--long" : "hub-trail"} aria-labelledby="ssk-toc-title" ref={nav} onPointerLeave={() => requestAnimationFrame(measure)}>
        <div className="hub-trail__head">
          <h2 className="hub-trail__heading" id="ssk-toc-title">
            {heading}
          </h2>
          {notes.map((note) => (
            <p className="hub-trail__note" key={note}>
              {note}
            </p>
          ))}
        </div>
        <Trail items={items} numbered={numbered} current={current} open={place.open} listRef={list} />
        {long ? (
          <div className="hub-trail__opening">
            <Trail items={main.slice(0, FIRST_FEW)} numbered={numbered} />
            <details>
              <summary>
                All {total} {unit}
              </summary>
              <Trail items={main.slice(FIRST_FEW)} numbered={numbered} />
            </details>
          </div>
        ) : null}
      </nav>

      <div className="hub-bar hub-needs-js" ref={bar} data-past={place.past ? "" : undefined}>
        <button type="button" className="hub-bar__button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <span className="hub-bar__count">
            {item ? counted && item.number && `${item.number} of ${total}` : `${total} ${unit}`}
          </span>
          <span className="hub-bar__title">{item?.title ?? heading}</span>
          <ListTree size={22} aria-hidden="true" />
          <span className="sr-only">. Open the contents list</span>
        </button>
        <div className="hub-bar__wire">
          <input
            ref={slider}
            className="hub-bar__slider"
            type="range"
            min={0}
            max={PROGRESS_STEPS}
            step={1}
            defaultValue={0}
            aria-label="Article reading progress"
            aria-valuetext="0% of article"
            onChange={(event) => seek(event.currentTarget.valueAsNumber)}
          />
        </div>
      </div>

      <dialog
        className="hub-sheet"
        ref={sheet}
        aria-labelledby="hub-sheet-title"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {open ? (
          <div className="hub-sheet__body">
            <div className="hub-sheet__head">
              <h2 className="hub-trail__heading" id="hub-sheet-title">
                {heading}
              </h2>
              <button type="button" className="hub-sheet__close" onClick={() => sheet.current?.close()}>
                <X size={22} aria-hidden="true" />
                <span className="sr-only">Close the contents list</span>
              </button>
            </div>
            <Trail items={items} numbered={numbered} current={current} listRef={sheetList} onChoose={() => sheet.current?.close()} />
            <div className="hub-sheet__more" aria-hidden="true" />
          </div>
        ) : null}
      </dialog>
    </>
  );
}
