"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

import { BootScript } from "@/components/ssk-ai/hub-search-boot";

/**
 * Remembers which months of the edition list are open, so Back and reload show the list
 * as the reader left it. It lives in this page's history entry: a fresh visit starts with
 * the default months, and two tabs do not disturb each other.
 */
const KEY = "hubMonths";

type Saved = { open: string[]; /** The edition the reader left through, and the scroll position then. */ row?: string; y?: number };

/** The same as `restore()` below, for a reload: it runs before the browser puts the scroll position back. */
const BOOT = `try{var s=history.state&&history.state.${KEY};s&&document.querySelectorAll("details[data-month]").forEach(function(d){d.open=s.open.includes(d.dataset.month)})}catch(e){}`;

const read = () => (window.history.state as Record<string, Saved | undefined> | null)?.[KEY];
const write = (saved: Saved) => window.history.replaceState({ ...window.history.state, [KEY]: saved }, "");

export function HubMonths({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = list.current;
    if (!root) return;
    const months = [...root.querySelectorAll<HTMLDetailsElement>("details[data-month]")];
    const open = () => months.filter((month) => month.open).map((month) => month.dataset.month ?? "");
    let frame = 0;

    const saved = read();
    if (saved) {
      for (const month of months) month.open = saved.open.includes(month.dataset.month ?? "");
      const row = saved.row ? root.querySelector(`a[href="${CSS.escape(saved.row)}"]`)?.closest("li") : null;
      const inView = () => {
        const box = row?.getBoundingClientRect();
        return !box || (box.top >= 0 && box.bottom <= window.innerHeight);
      };
      // The browser restores the scroll position itself; this steps in when the row still ends up off screen.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (!inView()) window.scrollTo({ top: saved.y ?? 0, behavior: "instant" });
          if (!inView()) row?.scrollIntoView({ block: "center", behavior: "instant" });
        });
      });
      write({ open: saved.open });
    }

    // `toggle` does not bubble, so it is caught on the way down.
    const onToggle = () => write({ ...read(), open: open() });
    const onClick = (event: MouseEvent) => {
      const row = (event.target as Element).closest?.(".hub-row a")?.getAttribute("href");
      write({ open: open(), ...(row ? { row, y: window.scrollY } : {}) });
    };
    root.addEventListener("toggle", onToggle, true);
    root.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("toggle", onToggle, true);
      root.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <div className="hub-months" ref={list}>
      {children}
      <BootScript code={BOOT} />
    </div>
  );
}
