import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { HubIndexHead, HubSubscribe } from "@/components/ssk-ai/hub-index";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { TOOLS_PATH, FINDER_PATH, experienceMetadata } from "@/lib/ssk-ai/standalone-pages";

const description = "Free interactive AI utilities for students, researchers and developers, starting with the AI Model Finder.";
export const metadata = experienceMetadata(TOOLS_PATH, "AI Tools | SSK AI Hub", description);

export default function ToolsPage() {
  return (
    <main id="main-content" className="page-shell ssk-page hub-index">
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
      <HubIndexHead title="AI Tools" tagline="Free, and no account required" />
      <section className="hub-lead hub-lead--plain" aria-labelledby="tool-finder">
        <div className="container hub-lead__grid">
          <div>
            <p className="hub-lead__edition">
              <strong>Edition 01</strong> <span>December 2026</span>
            </p>
            <h2 id="tool-finder" className="hub-lead__title">
              <Link href={FINDER_PATH}>AI Model Finder</Link>
            </h2>
            <p className="hub-lead__theme">
              Answer a few questions and get models that fit your task, with what they cost and how long they will be
              around.
            </p>
            <Link className="hub-button" href={FINDER_PATH}>
              Open Model Finder
            </Link>
          </div>
          <div>
            <h3 className="hub-lead__label">What you can do</h3>
            <ul className="hub-contents hub-contents--plain">
              <li>Find models for your task</li>
              <li>Estimate API costs</li>
              <li>Check retirement dates</li>
            </ul>
          </div>
        </div>
      </section>
      <HubSubscribe />
    </main>
  );
}
