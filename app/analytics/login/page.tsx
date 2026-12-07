import type { Metadata } from "next";
import { Suspense } from "react";

import { AnalyticsLogin } from "@/components/analytics-login";
import { buildPageMetadata } from "@/lib/content";

export const metadata: Metadata = {
  ...buildPageMetadata(
    {
      title: "Analytics Access",
      description: "Password-protected visitor analytics for ravindrassk.com.",
    },
    "/analytics/login",
  ),
  // A locked page has nothing to index and no business in search results.
  robots: { index: false, follow: false },
};

export default function AnalyticsLoginPage() {
  return (
    <main id="main-content" className="page-shell analytics-shell">
      <section className="section vmap-console vmap-console--gate">
        {/* The form reads ?from= and ?setup=, so it needs a boundary to be
            prerendered; the fallback keeps the frame from jumping. */}
        <Suspense fallback={<div className="vc-gate vc-gate--placeholder" aria-hidden="true" />}>
          <AnalyticsLogin />
        </Suspense>
      </section>
    </main>
  );
}
