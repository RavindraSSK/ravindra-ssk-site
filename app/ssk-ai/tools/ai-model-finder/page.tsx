import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { StandaloneExperience } from "@/components/ssk-ai/standalone-experience";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { TOOLS_PATH, FINDER_PATH, NOVEMBER_PATH, experienceMetadata, readFinderHtml } from "@/lib/ssk-ai/standalone-pages";

const title = "AI Model Finder — Compare Models, Costs and Retirements | SSK AI Hub";
const description = "Find AI models by task and budget, calculate estimated API token costs, and check upcoming model retirement dates.";
export const metadata = experienceMetadata(FINDER_PATH, title, description);
export const dynamic = "force-static";
export default function ModelFinderPage() {
  return (
    <main id="main-content" className="page-shell">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "AI Model Finder",
          description,
          url: `${DEFAULT_SITE_URL}${FINDER_PATH}`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <h1 className="sr-only">AI Model Finder</h1>
      <div className="container ssk-experience__intro">
        <Link className="inline-link" href={TOOLS_PATH}>
          <span aria-hidden="true">←</span> AI Tools
        </Link>
        <p>Task-based model selection, API estimates and retirement tracking.</p>
      </div>
      <StandaloneExperience html={readFinderHtml()} title="AI Model Finder" />
      <section className="section section--tight">
        <div className="container">
          <Link className="inline-link" href={NOVEMBER_PATH}>
            See what changed in November 2026 <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
