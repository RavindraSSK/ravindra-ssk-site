import type { Metadata } from "next";

import { StaticPage } from "@/components/static-page";
import { buildPageMetadata } from "@/lib/content";

export const metadata: Metadata = buildPageMetadata(
  {
    title: "UQRoute — Uncertainty-Gated Routing for LLM Tool Calling",
    description:
      "UQRoute: a small model's token-level uncertainty decides when to escalate a tool call to a 14B fallback. Beat matched-random escalation on 3 benchmarks with 21–79% fewer fallback calls.",
  },
  "/portfolio/uqroute",
);

export default function UQRoutePage() {
  return <StaticPage page="uqroute" />;
}
