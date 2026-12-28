"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Search, X } from "lucide-react";

import {
  countFacets,
  displayTitle,
  earlierStories,
  highlight,
  isSearch,
  searchHub,
  type HubEntry,
  type HubFacet,
  type HubFacets,
  type HubSearchData,
} from "@/lib/hub-search";
import { getLoadedHubSearch, loadHubSearch } from "@/lib/hub-search-client";
import { HUB_PATH, HUB_SEARCH_ID, HUB_SECTIONS } from "@/lib/ssk-ai/hub-sections";

const FIRST_ROWS = 12;
const MORE_ROWS = 24;
const TYPING_PAUSE_MS = 300;
/** Offered as buttons when a search finds nothing. */
const EXAMPLES = ["GPT-6", "robotics", "Claude Haiku"];

type FilterKey = "topic" | "company" | "section";
type View = { q: string } & Record<FilterKey, string>;

const EMPTY: View = { q: "", topic: "", company: "", section: "" };
const FILTER_KEYS: readonly FilterKey[] = ["topic", "company", "section"];

/** How many rows were open for which search, so Back from a story returns to the same list. */
let lastOpened = { query: "", rows: FIRST_ROWS };
const rememberRows = (view: View, rows: number) => {
  lastOpened = { query: toQuery(view), rows };
};

/** The same across a reload, together with the scroll position, which only fits once the rows are back. */
const RELOAD_KEY = "hub-list";
const saveForReload = () => {
  try {
    window.sessionStorage.setItem(RELOAD_KEY, JSON.stringify({ ...lastOpened, y: window.scrollY }));
  } catch {
    /* private mode: a reload starts at the first rows */
  }
};
/** Returns the scroll position to go back to, once, when this page view is a reload. */
function restoreAfterReload(): number | null {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(RELOAD_KEY) ?? "null") as (typeof lastOpened & { y: number }) | null;
    window.sessionStorage.removeItem(RELOAD_KEY);
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (!saved || navigation?.type !== "reload" || saved.rows <= FIRST_ROWS) return null;
    lastOpened = { query: saved.query, rows: saved.rows };
    return saved.y;
  } catch {
    return null;
  }
}

function toQuery(view: View) {
  const params = new URLSearchParams();
  if (view.q.trim()) params.set("q", view.q.trim());
  for (const key of FILTER_KEYS) if (view[key]) params.set(key, view[key]);
  return params.toString();
}

const count = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`;

/** Reads the address bar. Kept apart so only this empty component waits for the browser. */
function AddressBar({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const params = useSearchParams();
  useLayoutEffect(() => onChange(new URLSearchParams(params.toString())), [params, onChange]);
  return null;
}

function Marked({ text, query, fuzzy }: { text: string; query: string; fuzzy: boolean }) {
  if (!query) return text;
  return highlight(text, query, fuzzy).map((part, index) =>
    part.hit ? <mark key={index}>{part.text}</mark> : <span key={index}>{part.text}</span>,
  );
}

function StoryRow({
  entry,
  query,
  fuzzy,
  topicNames,
}: {
  entry: HubEntry;
  query: string;
  fuzzy: boolean;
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

function FilterSelect({
  label,
  all,
  value,
  options,
  onChange,
}: {
  label: string;
  all: string;
  value: string;
  options: readonly HubFacet[];
  onChange: (value: string, control: HTMLElement) => void;
}) {
  return (
    <label className="hub-select">
      <span className="sr-only">{label}</span>
      <select value={value} data-active={value ? "" : undefined} onChange={(event) => onChange(event.target.value, event.currentTarget)}>
        <option value="">{all}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id} disabled={option.count === 0 && option.id !== value}>
            {option.label} ({option.count})
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Search, topic buttons and the story list of the hub home. The first rows come rendered
 * from the server; the full index loads on the first search, filter or "Show more".
 * While a search or filter is on, the lead edition steps aside so results sit right
 * under the field. The view lives in the address bar, so it can be shared and Back works.
 */
export function HubExplorer({
  masthead,
  lead,
  leadPath,
  initial,
  facets,
  total,
}: {
  masthead: ReactNode;
  lead: ReactNode;
  /** The lead edition's page; its stories are left out of the list right below it. */
  leadPath?: string;
  /** The first of the earlier stories, newest first. */
  initial: readonly HubEntry[];
  facets: HubFacets;
  /** How many earlier stories there are. */
  total: number;
}) {
  const [view, setView] = useState<View>(EMPTY);
  const [rows, setRows] = useState(FIRST_ROWS);
  const [data, setData] = useState<HubSearchData | null>(getLoadedHubSearch);
  const [failed, setFailed] = useState(false);
  /** False until the address bar has been read, so a shared search is not mistaken for the plain page. */
  const [ready, setReady] = useState(false);

  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const topics = useRef<HTMLDivElement>(null);
  /** The query string this component last put in, or took from, the address bar. */
  const written = useRef("");
  const typing = useRef<number | undefined>(undefined);
  /** Row to focus once "Show more" has rendered it. */
  const focusRow = useRef<number | null>(null);
  /** Where a reloaded page was, until its rows are back. */
  const scrollBack = useRef<number | null>(null);
  /** A control to hold still on screen while the lead edition above it folds or unfolds. */
  const hold = useRef<{ control: HTMLElement; top: number } | null>(null);

  const topicNames = useMemo(() => new Map(facets.topics.map(({ id, label }) => [id, label])), [facets]);
  const query = isSearch(view.q) ? view.q.trim() : "";
  const active = Boolean(query) || FILTER_KEYS.some((key) => view[key]);

  const load = useCallback(
    () =>
      loadHubSearch().then(
        (index) => {
          setData(index);
          setFailed(false);
          return true;
        },
        () => {
          setFailed(true);
          return false;
        },
      ),
    [],
  );

  const write = useCallback((next: View, how: "push" | "replace") => {
    window.clearTimeout(typing.current);
    const text = toQuery(next);
    if (text === written.current) return;
    written.current = text;
    const url = text ? `${HUB_PATH}?${text}` : HUB_PATH;
    if (how === "push") window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }, []);

  const readAddress = useCallback(
    (params: URLSearchParams) => {
      const known = (key: FilterKey, options: readonly HubFacet[]) => {
        const value = params.get(key) ?? "";
        return options.some(({ id }) => id === value) ? value : "";
      };
      const next: View = {
        q: params.get("q") ?? "",
        topic: known("topic", facets.topics),
        company: known("company", facets.companies),
        section: known("section", facets.sections),
      };
      setReady(true);
      const text = toQuery(next);
      if (text === lastOpened.query) {
        setRows(lastOpened.rows);
        if (lastOpened.rows > FIRST_ROWS) load();
      }
      if (text === written.current) return;
      window.clearTimeout(typing.current);
      written.current = text;
      setView(next);
      if (text !== lastOpened.query) setRows(FIRST_ROWS);
      if (text) load();
    },
    [facets, load],
  );

  useEffect(() => () => window.clearTimeout(typing.current), []);

  // Runs before the address is read below, which then finds the rows to reopen.
  useLayoutEffect(() => {
    scrollBack.current = restoreAfterReload();
    window.addEventListener("pagehide", saveForReload);
    return () => window.removeEventListener("pagehide", saveForReload);
  }, []);

  // Arriving from the "Search stories" link on another hub page.
  useEffect(() => {
    if (window.location.hash === `#${HUB_SEARCH_ID}`) input.current?.focus();
  }, []);

  useLayoutEffect(() => {
    if (hold.current) {
      const { control, top } = hold.current;
      hold.current = null;
      window.scrollBy({ top: control.getBoundingClientRect().top - top, behavior: "instant" });
    }
    if (focusRow.current !== null) {
      const link = list.current?.querySelectorAll<HTMLAnchorElement>(".hub-row__title a")[focusRow.current];
      if (link) {
        focusRow.current = null;
        link.focus({ preventScroll: true });
      }
    }
  });

  // On a phone the topics scroll sideways; a shared link should show the one it picked.
  useLayoutEffect(() => {
    const row = topics.current;
    const chip = view.topic ? row?.querySelector<HTMLElement>('[aria-pressed="true"]') : null;
    if (!row || !chip) return;
    const { left, right } = chip.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    if (left < box.left || right > box.right) row.scrollLeft += left - box.left - (box.width - chip.offsetWidth) / 2;
  }, [view.topic]);

  const openRows = (amount: number, forView: View) => {
    setRows(amount);
    rememberRows(forView, amount);
  };

  const type = (q: string) => {
    const next = { ...view, q };
    setView(next);
    openRows(FIRST_ROWS, next);
    load();
    window.clearTimeout(typing.current);
    // The first letters open a new history entry; refining the same search does not.
    const how = written.current ? "replace" : "push";
    typing.current = window.setTimeout(() => write(next, how), TYPING_PAUSE_MS);
  };

  const filter = (changes: Partial<View>, control?: HTMLElement) => {
    const next = { ...view, ...changes };
    if (control) hold.current = { control, top: control.getBoundingClientRect().top };
    setView(next);
    openRows(FIRST_ROWS, next);
    write(next, "push");
    if (toQuery(next)) load();
  };

  const clearAll = () => {
    filter(EMPTY);
    input.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!query) return;
    write(view, "push");
    // Moves on to the results, and closes the keyboard on a phone.
    heading.current?.focus();
  };

  const result = useMemo(() => {
    if (active) return data ? searchHub(data, query, view) : null;
    return { entries: data ? earlierStories(data.entries, leadPath) : [...initial], fuzzy: false };
  }, [data, query, view, active, initial, leadPath]);

  const loading = active && !result && !failed;
  // Hands over from the mark HubSearchBoot set before the first paint.
  useLayoutEffect(() => {
    if (ready && !loading) document.documentElement.removeAttribute("data-hub-results");
  }, [ready, loading]);
  // After the hand-over, so the rows already take up their space.
  useLayoutEffect(() => {
    if (scrollBack.current === null || !data || rows <= FIRST_ROWS) return;
    window.scrollTo({ top: scrollBack.current, behavior: "instant" });
    scrollBack.current = null;
  }, [data, rows]);

  const counts = useMemo(() => (data ? countFacets(data, query, view) : facets), [data, query, view, facets]);
  const matches = data || active ? (result?.entries.length ?? 0) : total;
  const visible = result?.entries.slice(0, rows) ?? [];
  // When every row is from one section, its color would tell the reader nothing.
  const mixed = visible.some((entry) => entry.section !== visible[0].section);
  const fuzzy = result?.fuzzy ?? false;

  const showMore = () => {
    focusRow.current = visible.length;
    openRows(visible.length + MORE_ROWS, view);
    load();
  };

  let status: string;
  if (failed && !data) status = "The story list did not load.";
  else if (!result) status = "Loading stories…";
  else if (matches === 0) status = "No stories found.";
  else if (fuzzy) status = `No exact match. ${count(matches, "close match", "close matches")} instead.`;
  else if (visible.length < matches) status = `Showing ${visible.length} of ${matches}${query ? "" : ", newest first"}`;
  else status = count(matches, "match", "matches");

  const chosen = FILTER_KEYS.flatMap((key) => {
    const options = { topic: facets.topics, company: facets.companies, section: facets.sections }[key];
    const label = options.find(({ id }) => id === view[key])?.label;
    return label ? [{ key, label }] : [];
  });
  const withoutFilters = data && query && chosen.length > 0 && matches === 0 ? searchHub(data, query).entries.length : 0;

  return (
    <>
      <Suspense fallback={null}>
        <AddressBar onChange={readAddress} />
      </Suspense>

      <section className="hub-open" aria-label="Search the hub">
        <div className="container">
          {masthead}
          <form className="hub-search hub-needs-js" role="search" action={HUB_PATH} onSubmit={submit}>
            <label className="sr-only" htmlFor={HUB_SEARCH_ID}>
              Search every story
            </label>
            <Search className="hub-search__icon" size={22} aria-hidden="true" />
            <input
              ref={input}
              id={HUB_SEARCH_ID}
              name="q"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Search every story"
              value={view.q}
              onFocus={load}
              onChange={(event) => type(event.target.value)}
            />
            {view.q ? (
              <button
                className="hub-search__clear"
                type="button"
                aria-label="Clear the search text"
                onClick={() => {
                  filter({ q: "" });
                  input.current?.focus();
                }}
              >
                <X size={20} aria-hidden="true" />
              </button>
            ) : (
              <span className="hub-search__examples" aria-hidden="true">
                Try GPT-6, robotics or Claude Haiku
              </span>
            )}
          </form>
          <div className="hub-topics hub-needs-js" role="group" aria-label="Topics" ref={topics}>
            {counts.topics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                className="hub-topic"
                aria-pressed={view.topic === topic.id}
                onClick={() => filter({ topic: view.topic === topic.id ? "" : topic.id })}
              >
                {topic.label} <span className="hub-topic__count" data-waiting={loading ? "" : undefined}>{topic.count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {active ? null : lead}

      <section className="hub-stories" aria-labelledby="hub-stories-title" data-results={active ? "" : undefined} data-loading={loading ? "" : undefined}>
        <div className="container">
          <div className="hub-stories__head">
            <h2 id="hub-stories-title" className="hub-heading" ref={heading} tabIndex={-1}>
              {active ? "Results" : leadPath ? "Earlier stories" : "All stories"}
            </h2>
            <p className="hub-stories__status" role="status">
              {status}
            </p>
            <div className="hub-stories__filters hub-needs-js">
              <FilterSelect
                label="Company"
                all="All companies"
                value={view.company}
                options={counts.companies}
                onChange={(company, control) => filter({ company }, control)}
              />
              <FilterSelect
                label="Section"
                all="All sections"
                value={view.section}
                options={counts.sections}
                onChange={(section, control) => filter({ section }, control)}
              />
            </div>
          </div>

          {chosen.length > 0 ? (
            <div className="hub-chosen" role="group" aria-label="Active filters">
              {chosen.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  className="hub-chosen__item"
                  aria-label={`Remove filter: ${label}`}
                  onClick={() => {
                    filter({ [key]: "" });
                    heading.current?.focus({ preventScroll: true });
                  }}
                >
                  {label}
                  <X size={16} aria-hidden="true" />
                </button>
              ))}
              <button type="button" className="hub-chosen__clear" onClick={clearAll}>
                Clear all
              </button>
            </div>
          ) : null}

          {visible.length > 0 ? (
            // A click may come before the typing pause ends; save the search first so Back finds it.
            <ol className="hub-rows list-reset" data-mixed={mixed ? "" : undefined} ref={list} onClickCapture={() => write(view, written.current ? "replace" : "push")}>
              {visible.map((entry) => (
                <StoryRow key={entry.href} entry={entry} query={query} fuzzy={fuzzy} topicNames={topicNames} />
              ))}
            </ol>
          ) : null}

          {result && matches === 0 ? (
            <div className="hub-none">
              <p className="hub-none__title">{query ? `Nothing matches “${query}”${withoutFilters > 0 ? " with these filters" : ""}.` : "Nothing matches these filters together."}</p>
              {withoutFilters > 0 ? (
                <button
                  type="button"
                  className="hub-button"
                  onClick={() => {
                    filter({ ...EMPTY, q: view.q });
                    heading.current?.focus({ preventScroll: true });
                  }}
                >
                  Search all sections and topics ({withoutFilters})
                </button>
              ) : (
                <>
                  <p>
                    Check the spelling, or try one of these. You can also browse{" "}
                    <Link href="/ssk-ai/tech-news">every weekly edition</Link> by date.
                  </p>
                  <div className="hub-none__examples">
                    {EXAMPLES.map((example) => (
                      <button
                        key={example}
                        type="button"
                        className="hub-button hub-button--quiet"
                        onClick={() => {
                          filter({ ...EMPTY, q: example });
                          heading.current?.focus({ preventScroll: true });
                        }}
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : null}

          {failed && !data ? (
            <div className="hub-none">
              <p className="hub-none__title">Check your connection, then load the stories again.</p>
              <button
                type="button"
                className="hub-button"
                // The button goes away once the stories are in; the heading takes the focus.
                onClick={async () => (await load()) && heading.current?.focus({ preventScroll: true })}
              >
                Load stories
              </button>
            </div>
          ) : null}

          {result && visible.length < matches && !(failed && !data) ? (
            <button type="button" className="hub-button hub-button--quiet hub-needs-js" onClick={showMore}>
              Show more
            </button>
          ) : null}
        </div>
      </section>
    </>
  );
}
