"use client";

import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

import { BootScript } from "@/components/ssk-ai/hub-search-boot";
import { focusOn, openStory } from "@/components/ssk-ai/reading-links";

type Version = "full" | "short";

const KEY = "ssk-read-version";
const CHANGED = "ssk-read-version";

/**
 * A remembered "Short version" is marked on <html> before the first paint, and ssk-read.css
 * hides the long parts from there. Without a mark, or without JavaScript, everything shows.
 */
const MARK = `try{if(localStorage.getItem("${KEY}")==="short")document.documentElement.dataset.read="short"}catch(e){}`;

export const VersionBoot = () => <BootScript code={MARK} />;

const read = (): Version => (document.documentElement.dataset.read === "short" ? "short" : "full");

const subscribe = (notify: () => void) => {
  window.addEventListener(CHANGED, notify);
  return () => window.removeEventListener(CHANGED, notify);
};

/** Folds or unfolds every story. "until-found" keeps the folded text open to find-in-page. */
function apply(version: Version) {
  if (version === "short") document.documentElement.dataset.read = "short";
  else delete document.documentElement.dataset.read;
  document.querySelectorAll<HTMLElement>("[data-story]").forEach((story) => {
    story.querySelectorAll("[data-more]").forEach((part) => {
      if (version === "short" && !("full" in story.dataset)) part.setAttribute("hidden", "until-found");
      else part.removeAttribute("hidden");
    });
  });
  window.dispatchEvent(new Event(CHANGED));
}

/** Two buttons near the top: every story in full, or what happened and why it matters. */
export function VersionSwitch({ full, short }: { full: number; short: number }) {
  const version = useSyncExternalStore(subscribe, read, () => "full" as const);

  useLayoutEffect(() => {
    // After an in-app navigation the boot script did not run.
    let kept: string | null = null;
    try {
      kept = localStorage.getItem(KEY);
    } catch {
      /* private mode */
    }
    apply(kept === "short" ? "short" : "full");
    // The mark is on <html>, which outlives this page: the next one may have no switch.
    return () => {
      delete document.documentElement.dataset.read;
    };
  }, []);

  useEffect(() => {
    const onFound = (event: Event) => {
      const story = (event.target as Element | null)?.closest<HTMLElement>("[data-story]");
      if (story) openStory(story);
    };
    const onOpen = (event: MouseEvent) => {
      const story = (event.target as Element | null)?.closest?.("[data-open-story]")?.closest<HTMLElement>("[data-story]");
      if (!story) return;
      openStory(story);
      // The first thing that was hidden and has a name: a step, a diagram with its caption, a heading.
      const first = story.querySelector<HTMLElement>("[data-more] :is(dt, figure, h3)");
      if (!first) return;
      focusOn(first);
      first.scrollIntoView({ block: "start" });
    };
    document.addEventListener("beforematch", onFound);
    document.addEventListener("click", onOpen);
    return () => {
      document.removeEventListener("beforematch", onFound);
      document.removeEventListener("click", onOpen);
    };
  }, []);

  const choose = (next: Version) => {
    document.querySelectorAll<HTMLElement>("[data-story]").forEach((story) => delete story.dataset.full);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* private mode: the choice holds for this page */
    }
    apply(next);
  };

  return (
    <div className="hub-version hub-needs-js" role="group" aria-label="How much to read">
      {(
        [
          ["full", "Full story", full],
          ["short", "Short version", short],
        ] as const
      ).map(([id, label, minutes]) => (
        <button key={id} type="button" className="hub-version__button" data-version={id} aria-pressed={version === id} onClick={() => choose(id)}>
          <strong>{label}</strong> <span>{minutes} min</span>
        </button>
      ))}
    </div>
  );
}
