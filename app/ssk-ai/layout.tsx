import type { ReactNode } from "react";

import { HubFrame } from "@/components/ssk-ai/hub-frame";

/**
 * Without JavaScript the site's entrance animation never runs, which would leave the
 * page transparent; controls that need JavaScript are hidden instead.
 */
const NO_SCRIPT_CSS = `[style*="opacity:0"]{opacity:1!important;transform:none!important}.hub-needs-js{display:none!important}.hub-trail__note{display:block!important}`;

export default function SskAiHubLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <>
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>
      <HubFrame>{children}</HubFrame>
    </>
  );
}
