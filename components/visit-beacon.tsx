"use client";

import { useEffect } from "react";

const SESSION_FLAG = "ssk-visit-recorded";

/**
 * Records one visit per browser session. Sits in the root layout so every
 * route counts, and stays silent when the store is not configured.
 */
export function VisitBeacon() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_FLAG)) return;
      sessionStorage.setItem(SESSION_FLAG, "1");
    } catch {
      // Private mode or storage disabled — record the visit anyway.
    }

    // The landing path and referrer travel in the body: the Referer header on
    // this fetch is the current page, not the site the visitor arrived from.
    void fetch("/api/visit", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ref: document.referrer || "",
        path: window.location.pathname,
      }),
    }).catch(() => {
      // Analytics must never surface an error to the visitor.
    });
  }, []);

  return null;
}
