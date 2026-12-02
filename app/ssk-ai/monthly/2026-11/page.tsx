import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { StandaloneExperience } from "@/components/ssk-ai/standalone-experience";
import { personSchema } from "@/lib/content";
import { DEFAULT_SITE_URL } from "@/lib/site-url";
import { MONTHLY_PATH, NOVEMBER_PATH, FINDER_PATH, experienceMetadata, readReplayHtml } from "@/lib/ssk-ai/standalone-pages";

const title = "November 2026 in AI — Interactive Replay | SSK AI Hub";
const description = "Replay November 2026 day by day, explore AI model prices and releases, and test what you learned with an interactive quiz.";
export const metadata = experienceMetadata(NOVEMBER_PATH, title, description, "article");
export const dynamic = "force-static";
export default function NovemberReplayPage() {
  return (
    <main id="main-content" className="page-shell">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description,
          datePublished: "2026-12-01",
          author: { "@type": "Person", "@id": personSchema["@id"], name: personSchema.name, alternateName: personSchema.alternateName, url: personSchema.url },
          publisher: { "@type": "Organization", name: "SSK AI Hub", url: `${DEFAULT_SITE_URL}/ssk-ai`, logo: { "@type": "ImageObject", url: `${DEFAULT_SITE_URL}/branding/logo-light.png`, width: 512, height: 512 } },
          image: `${DEFAULT_SITE_URL}/ssk-ai/opengraph-image`,
          mainEntityOfPage: { "@type": "WebPage", "@id": `${DEFAULT_SITE_URL}${NOVEMBER_PATH}` },
          url: `${DEFAULT_SITE_URL}${NOVEMBER_PATH}`,
          inLanguage: "en-US",
        }}
      />
      <div className="container ssk-experience__intro">
        <Link className="inline-link" href={MONTHLY_PATH}>
          <span aria-hidden="true">←</span> Monthly Reviews
        </Link>
        <p>November 1–30, 2026 · Interactive replay, price board and quiz.</p>
      </div>
      <StandaloneExperience html={readReplayHtml()} title="November 2026 AI interactive replay" />
      <section className="section section--tight ssk-experience__cta">
        <div className="container">
          <h2>Which of these new models should you use?</h2>
          <Link className="button button--primary" href={FINDER_PATH}>
            Try the AI Model Finder <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
