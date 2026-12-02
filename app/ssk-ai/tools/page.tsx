import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { TOOLS_PATH, FINDER_PATH, experienceMetadata } from "@/lib/ssk-ai/standalone-pages";

const description = "Free interactive AI utilities for students, researchers and developers, starting with the AI Model Finder.";
export const metadata = experienceMetadata(TOOLS_PATH, "AI Tools | SSK AI Hub", description);

export default function ToolsPage() {
  return (
    <main id="main-content" className="page-shell ssk-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "AI Tools",
          description,
          url: `${DEFAULT_SITE_URL}${TOOLS_PATH}`,
          hasPart: [{ "@type": "WebApplication", name: "AI Model Finder", url: `${DEFAULT_SITE_URL}${FINDER_PATH}` }],
        }}
      />
      <section className="section section--tight">
        <div className="container">
          <Link className="inline-link ssk-review__back" href="/ssk-ai">
            <span aria-hidden="true">←</span> SSK AI Hub
          </Link>
          <h1 className="page-title">AI Tools</h1>
          <p className="page-copy ssk-review__lede">{description}</p>
          <article className="card ssk-review__tool">
            <span className="meta-pill">Edition 01 · December 2026</span>
            <h2>AI Model Finder</h2>
            <p className="card-copy">Find models for your task, estimate API costs and check retirement dates. No account required.</p>
            <Link className="button button--primary" href={FINDER_PATH}>
              Open Model Finder <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>
    </main>
  );
}
