"use client";

import { useEffect } from "react";

/** Makes the copy buttons in a static article work. The buttons are in the HTML already. */
export function CopyCode() {
  useEffect(() => {
    const timers = new Set<number>();
    const onClick = async (event: MouseEvent) => {
      const button = (event.target as Element | null)?.closest?.<HTMLButtonElement>("[data-copy]");
      const code = button?.parentElement?.querySelector("pre");
      if (!button || !code) return;
      try {
        await navigator.clipboard.writeText(code.textContent ?? "");
        button.textContent = "Copied";
      } catch {
        // No permission: select the text, so the reader's own copy command works.
        getSelection()?.selectAllChildren(code);
        button.textContent = "Selected";
      }
      timers.add(window.setTimeout(() => (button.textContent = "Copy"), 2000));
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);
  return null;
}
