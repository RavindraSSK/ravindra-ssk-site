"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const SESSION_FLAG = "ssk-visit-recorded";

function send(body: Record<string, string>) {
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
    send({ kind: "view", path: pathname });
  }, [pathname]);

  return null;
}
