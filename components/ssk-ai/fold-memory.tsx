"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * Remembers which `<details data-fold>` inside it are open, for this browser tab, so Back
 * from an edition returns to the month it was opened from. Without JavaScript the folds
 * still work; they just start as the server rendered them.
 */
export function FoldMemory({ name, children }: { name: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const key = `hub-folds:${name}`;
    let saved: Record<string, boolean> = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(key) ?? "{}") ?? {};
    } catch {
      // Storage can be blocked or damaged; the defaults are fine.
    }
    element.querySelectorAll<HTMLDetailsElement>("details[data-fold]").forEach((fold) => {
      const open = saved[fold.dataset.fold ?? ""];
      if (typeof open === "boolean") fold.open = open;
    });

    const remember = (event: Event) => {
      const fold = event.target;
      if (!(fold instanceof HTMLDetailsElement) || !fold.dataset.fold) return;
      saved[fold.dataset.fold] = fold.open;
      try {
        sessionStorage.setItem(key, JSON.stringify(saved));
      } catch {
        // Same as above.
      }
    };
    // "toggle" does not bubble, so listen on the way down.
    element.addEventListener("toggle", remember, true);
    return () => element.removeEventListener("toggle", remember, true);
  }, [name]);

  return <div ref={root}>{children}</div>;
}
