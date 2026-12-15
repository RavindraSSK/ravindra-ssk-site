"use client";

import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { useEffect, useRef } from "react";

const SESSION_FLAG = "ssk-visit-recorded";
/** Set once a session has gone past its landing page, so "engaged" is sent once. */
const ENGAGED_FLAG = "ssk-visit-engaged";

function send(body: Record<string, string | number | boolean>) {
  void fetch("/api/visit", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    // Analytics must never surface an error to the visitor.
  });
}

/**
 * Records one visit per browser session (landing page, referrer, ?ref= tag) and then one
 * page view per in-site navigation, so the dashboard can show which articles get read and
 * from where. Sits in the root layout and stays silent when the store is not configured.
 */
export function VisitBeacon() {
  const pathname = usePathname();
  const landed = useRef(false);

  useEffect(() => {
    if (!landed.current) {
      landed.current = true;
      let firstInSession = true;
      try {
        firstInSession = !sessionStorage.getItem(SESSION_FLAG);
        sessionStorage.setItem(SESSION_FLAG, "1");
      } catch {
        // Private mode or storage disabled — record the visit anyway.
      }
      if (firstInSession) {
        // The landing path and referrer travel in the body: the Referer header on
        // this fetch is the current page, not the site the visitor arrived from.
        send({
          ref: document.referrer || "",
          path: window.location.pathname,
          campaign: new URLSearchParams(window.location.search).get("ref") ?? "",
        });
        return;
      }
    }
    // First navigation after the landing page marks the session engaged, once.
    // Anything after that is just another view: the bounce rate only asks
    // whether a session got past page one, not how far it went.
    let engaged = false;
    try {
      if (!sessionStorage.getItem(ENGAGED_FLAG)) {
        sessionStorage.setItem(ENGAGED_FLAG, "1");
        engaged = true;
      }
    } catch {
      // Storage disabled: the view still counts, it just cannot be deduplicated.
    }
    send({ kind: "view", path: pathname, engaged });
  }, [pathname]);

  // Core Web Vitals, measured in the visitor's own browser. Each metric fires
  // at most once per page, and CLS only when the page is hidden, so this is a
  // handful of beacons per session rather than a stream.
  useReportWebVitals(({ name, value }) => {
    send({ kind: "vital", name, value, path: window.location.pathname });
  });

  return null;
}
