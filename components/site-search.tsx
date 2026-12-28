"use client";

import { useRouter } from "next/navigation";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";

import { displayTitle, isSearch, searchHub, type HubSearchData } from "@/lib/hub-search";
import { getLoadedHubSearch, loadHubSearch } from "@/lib/hub-search-client";
import type { SearchEntry } from "@/lib/search-index";

const MAX_RESULTS = 8;
/** Hub stories listed under the site results; the rest are one link away, on the hub. */
const MAX_STORIES = 6;

/** Suggestions shown before the visitor types: the routes people most often look for. */
const STARTERS = ["Projects", "Tech News", "Experience", "Contact"];

function normalise(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
}

function score(entry: SearchEntry, terms: string[]) {
  const title = normalise(entry.title);
  const rest = normalise(`${entry.hint} ${entry.kind} ${entry.keywords ?? ""}`);
  let total = 0;
  for (const term of terms) {
    if (title.startsWith(term)) total += 6;
    else if (title.includes(` ${term}`)) total += 4;
    else if (title.includes(term)) total += 3;
    else if (rest.includes(term)) total += 1;
    else return 0; // every word must match somewhere
  }
  return total;
}

/** Hub stories for a query, without anything the site results already list. */
function findStories(data: HubSearchData | null, query: string, pages: readonly SearchEntry[]): SearchEntry[] {
  if (!data || !isSearch(query)) return [];
  const { entries, fuzzy } = searchHub(data, query);
  // A one-letter-off guess helps only when nothing else was found.
  if (fuzzy && pages.length > 0) return [];
  const listed = new Set(pages.map((page) => page.href));
  const stories = entries.filter((entry) => !entry.whole && !listed.has(entry.href));
  const shown = stories.slice(0, MAX_STORIES).map((entry) => ({
    title: entry.title,
    href: entry.href,
    kind: entry.edition,
    hint: `${entry.dateLabel} — ${entry.summary}`,
  }));
  if (stories.length <= MAX_STORIES) return shown;
  return [
    ...shown,
    {
      title: `See all ${entries.length} matches in SSK AI Hub`,
      href: `/ssk-ai?q=${encodeURIComponent(query.trim())}`,
      kind: "Hub",
      hint: "Filter them by topic, company and section",
    },
  ];
}

export function SiteSearch({ index, variant }: { index: SearchEntry[]; variant: "header" | "menu" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [hub, setHub] = useState<HubSearchData | null>(getLoadedHubSearch);
  const [hubFailed, setHubFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const pages = useMemo(() => {
    const terms = normalise(query).split(/\s+/).filter(Boolean);
    if (!terms.length) {
      return STARTERS.map((title) => index.find((entry) => entry.title === title)).filter(
        (entry): entry is SearchEntry => Boolean(entry),
      );
    }
    return index
      .map((entry) => ({ entry, value: score(entry, terms) }))
      .filter(({ value }) => value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, MAX_RESULTS)
      .map(({ entry }) => entry);
  }, [index, query]);
  const stories = useMemo(() => findStories(hub, query, pages), [hub, query, pages]);
  const results = useMemo(() => [...pages, ...stories], [pages, stories]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
    triggerRef.current?.focus();
  }, []);

  // ⌘K / Ctrl+K and "/" open search from anywhere. Only the header instance listens.
  useEffect(() => {
    if (variant !== "header") return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, [contenteditable='true']");
      if ((event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [variant]);

  // The hub's stories are a separate file, fetched the first time search is opened.
  useEffect(() => {
    if (!open || hub) return;
    let current = true;
    loadHubSearch().then(
      (data) => current && setHub(data),
      () => current && setHubFailed(true),
    );
    return () => {
      current = false;
    };
  }, [open, hub]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = previous;
      cancelAnimationFrame(frame);
    };
  }, [open]);

  const go = (entry: SearchEntry) => {
    close();
    const [path, hash] = entry.href.split("#");
    if (hash && path === window.location.pathname) {
      // Same page: change only the hash so listeners (e.g. Portfolio tabs) react.
      window.location.assign(`#${hash}`);
      return;
    }
    router.push(entry.href);
  };

  const move = (position: number) => {
    setActive(position);
    // Stories can make the list longer than the dialog.
    document.getElementById(`site-search-option-${position}`)?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      move(Math.min(active + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(Math.max(active - 1, 0));
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      go(results[active]);
    } else if (event.key === "Tab") {
      // keep focus inside the dialog: the input is the only tab stop besides the close button
      const focusables = Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>("input, button, a[href]"),
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        className={`site-search-trigger site-search-trigger--${variant}`}
        type="button"
        aria-label="Search the site"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Search size={17} aria-hidden="true" />
        {variant === "header" ? (
          <kbd className="site-search-trigger__hint" aria-hidden="true">
            ⌘K
          </kbd>
        ) : (
          <span>Search</span>
        )}
      </button>

      {open ? (
        <div className="site-search" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && close()}>
          <div className="site-search__panel" role="dialog" aria-modal="true" aria-label="Search the site" onKeyDown={onKeyDown}>
            <div className="site-search__field">
              <Search size={18} aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                inputMode="search"
                enterKeyHint="go"
                autoComplete="off"
                spellCheck={false}
                placeholder="Search projects, articles, AI news…"
                aria-label="Search"
                aria-controls="site-search-results"
                aria-activedescendant={results[active] ? `site-search-option-${active}` : undefined}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
              />
              <button className="site-search__close" type="button" aria-label="Close search" onClick={close}>
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p className="site-search__label">{query ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Popular"}</p>

            {results.length ? (
              <ul className="site-search__results list-reset" id="site-search-results" role="listbox">
                {results.map((entry, position) => (
                  <li key={`${entry.href}-${entry.title}`} role="presentation">
                    {position === pages.length ? (
                      <p className="site-search__label site-search__label--group">Stories from SSK AI Hub</p>
                    ) : null}
                    <a
                      id={`site-search-option-${position}`}
                      role="option"
                      aria-selected={position === active}
                      className={`site-search__result${position === active ? " is-active" : ""}`}
                      href={entry.href}
                      tabIndex={-1}
                      onMouseEnter={() => setActive(position)}
                      onClick={(event) => {
                        event.preventDefault();
                        go(entry);
                      }}
                    >
                      <span className="site-search__text">
                        <span className="site-search__title">{displayTitle(entry.title)}</span>
                        <span className="site-search__hint">{entry.hint}</span>
                      </span>
                      <span className="site-search__kind">{entry.kind}</span>
                      <ArrowRight className="site-search__arrow" size={16} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : !hub && !hubFailed ? (
              <p className="site-search__empty">Searching stories…</p>
            ) : (
              <p className="site-search__empty">
                Nothing matched “{query}”. Try a skill (PyTorch, SHAP), a project, or a topic like “LLM evaluation”.
              </p>
            )}

            <p className="site-search__footer" aria-hidden="true">
              <span><kbd>↑</kbd><kbd>↓</kbd> to move</span>
              <span><kbd>Enter</kbd> to open</span>
              <span><kbd>Esc</kbd> to close</span>
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
