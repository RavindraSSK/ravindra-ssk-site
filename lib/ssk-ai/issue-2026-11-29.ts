import type { SskAiIssue } from "./types";

/**
 * Editorial source: the SSK AI Hub November 22–28, 2026 handoff package
 * (content/article.md, data/seo.json, data/manifest.json, sources/SOURCES.md),
 * checked against primary sources on November 28–29, 2026.
 *
 * Adjustments against the package, all from the primary pages:
 * - Healthcare: OpenAI first announced the healthcare model configuration on
 *   November 16 (before this window). The in-window event is the November 24 API
 *   changelog / model release notes entry listing four healthcare model IDs, so
 *   the story is framed as that availability step.
 * - Microduck: the post shows real-robot footage around cones, but steering is
 *   operator-directed via gamepad and no hardware success rates are reported.
 * - UK AISI: adds the headline figure (0.2%–23% miss rate for one monitor) and
 *   links the AISI blog (Nov 23) and the paper on arXiv.
 * - NVIDIA: names the model behind the 21%→56% figure (GPT 6.1).
 * - Pydantic: notes that Pax runs commands as the user with no sandbox or approval
 *   step unless one is added.
 *
 * Visuals: website cover and five story illustrations from the package (WebP),
 * each a conceptual AI-generated editorial illustration with the SSK logo baked in.
 * The package has no per-story developer takeaway, so that block is omitted.
 */

const IMG = "/ssk-ai/2026-11-29";

const COVER_ALT =
  "SSK AI Hub November 22–28, 2026, Week 4 cover titled The Next AI Challenge: Proving What Actually Works, with five illustrated panels labelled Evaluation, Context, Healthcare, Robotics and Agent Tools. Conceptual AI-generated artwork, not product screenshots.";

export const issueNovember29_2026: SskAiIssue = {
  slug: "ai-technology-updates-november-22-28-2026",
  edition: {
    kind: "weekly",
    number: 16,
    volume: 1,
    periodStart: "2026-11-22",
    periodEnd: "2026-11-28",
    periodLabel: "November 22–28, 2026",
  },
  datePublished: "2026-11-29",
  dateLabel: "November 29, 2026",
  cardTitle: "SSK AI: Proving What Actually Works",
  title: "SSK AI Hub — November 2026 Week 4: The Next AI Challenge: Proving What Actually Works",
  heading: "The Next AI Challenge: Proving What Actually Works",
  seoTitle: "SSK AI Hub — November 2026 Week 4: The Next AI Challenge: Proving What Actually Works",
  seoDescription:
    "Five AI engineering developments on agent evaluation, context management, healthcare APIs, robotics and modular agent harnesses.",
  schemaType: "NewsArticle",
  tocHeading: "Table of contents",
  theme:
    "A capable model is only the beginning. The common question this week: can a system deliver useful work under measurable constraints?",
  hero: {
    kind: "editorial-image",
    src: `${IMG}/00-cover-website.webp`,
    width: 1600,
    height: 900,
    alt: COVER_ALT,
    caption: "Week 4: evidence over hype. Original AI-generated conceptual artwork.",
    description:
      "Original SSK AI Hub editorial cover for the November 22–28, 2026 edition — conceptual artwork, not official product images.",
  },
  socialImage: {
    src: `${IMG}/00-cover-social-1200x630.webp`,
    width: 1200,
    height: 630,
    alt: COVER_ALT,
  },
  storyLabels: {
    happened: "What changed",
    example: "Reality check",
  },
  readingListLabels: { title: "The week in 60 seconds", detail: "Area" },
  opening: [
    "A capable model is only the beginning. This week, research and developer releases highlighted the importance of **evaluation design, memory management, specialized deployment, physical testing and modular agent infrastructure**.",
    "The common question is whether a system can deliver useful work under measurable constraints.",
    "Each story separates what the source demonstrated or documented from potential applications, and ends with a reality check. Results are attributed to the organisation that reported them. Source review: November 28–29, 2026; research cutoff the afternoon of November 28 (US Central), so this is not an exhaustive end-of-week scan.",
  ],
  relatedReading: [
    "Catch up on the ",
    { href: "/ssk-ai/tech-news/ai-technology-updates-november-15-21-2026", label: "November 15–21 briefing" },
    " and the ",
    { href: "/ssk-ai/tech-news/ai-technology-updates-november-8-14-2026", label: "November 8–14 briefing" },
    ", or browse every edition on the ",
    { href: "/ssk-ai/tech-news", label: "SSK AI Tech News" },
    " desk.",
  ],
  readingList: [
    { storyId: "aisi-monitor-evaluations", development: "UK AISI: reliability evaluations need stronger evidence", announced: "November 22–23", question: "Evaluation" },
    { storyId: "nvidia-context-management", development: "NVIDIA: agents manage their own context", announced: "November 23", question: "Context" },
    { storyId: "openai-healthcare-configurations", development: "Healthcare model configurations in the OpenAI API", announced: "November 24", question: "Healthcare" },
    { storyId: "nvidia-microduck-navigation", development: "NVIDIA Microduck: simulation to physical robotics", announced: "November 24", question: "Robotics" },
    { storyId: "pydantic-pax-harness", development: "Pydantic Pax and Harness beta", announced: "November 25", question: "Agent tools" },
  ],
  stories: [
    {
      rank: 1,
      id: "aisi-monitor-evaluations",
      date: "2026-11-22",
      additionalDates: ["2026-11-23"],
      headline: "UK AISI: reliability evaluations need stronger evidence",
      posterHeadline: "UK AISI: how you test changes what you measure",
      status: "Research publication (case study)",
      type: "AI safety / evaluation",
      audienceTags: ["Evaluation", "Security"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/01-aisi-reliability.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual editorial illustration titled How you test changes what you measure: a winding evaluation path with check and cross markers, a robot, a researcher with a clipboard and a gauge, against a London skyline. AI-generated artwork, not a real evaluation chart.",
        caption: "UK AISI — conceptual editorial illustration (AI-generated).",
        description: "UK AISI monitor-evaluation story — conceptual editorial illustration.",
      },
      whatHappened: [
        "A UK AI Security Institute case study found that measured monitor reliability depends heavily on evaluation methodology. Testing one monitor against one AI agent, AISI reports that **the same monitor missed between 0.2% and 23% of successful synthetic attacks**, depending on the “attack policy” used to generate them — from basic prompting at the low end to transcript editing at the high end.",
      ],
      applications: [
        {
          text: "Researchers compared synthetic evaluation conditions for one monitor and one agent",
          kind: "demonstrated",
          attribution: "UK AISI",
        },
        { text: "More robust evaluation design", kind: "potential" },
        { text: "Layered safeguards rather than relying on monitors alone", kind: "potential" },
      ],
      realWorldExample:
        "A single controlled study **cannot establish deployment-wide failure rates**. AISI itself says the result comes from one monitor and one agent, and that synthetic attack transcripts are only a proxy for real deployments.",
      source: {
        heading: "Story 1 — UK AISI: Attack policy selection can mislead monitor evaluators",
        body: "Primary sources: the AISI research paper (November 22) and AISI blog post (November 23). Miss-rate figures are **AISI-reported** from a single case study.",
        links: [
          {
            label: "UK AISI blog: Attack policy selection can make monitor evaluations misleading",
            href: "https://www.aisi.gov.uk/blog/attack-policy-selection-can-make-monitor-evaluations-misleading",
          },
          { label: "arXiv: Attack Policy Selection can Mislead Monitor Evaluators", href: "https://arxiv.org/abs/2611.34934" },
        ],
      },
    },
    {
      rank: 2,
      id: "nvidia-context-management",
      date: "2026-11-23",
      headline: "NVIDIA: agents manage their own context",
      posterHeadline: "NVIDIA: let agents manage their own context",
      status: "Research dev note and paper",
      type: "Agent memory / context management",
      audienceTags: ["Agents", "Developers"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/02-nvidia-context.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual editorial illustration titled Let agents manage their own context: stacks of documents, code and charts funnel into a central processor that routes a smaller set of items onward. AI-generated artwork, not an NVIDIA product image.",
        caption: "NVIDIA context management — conceptual editorial illustration (AI-generated).",
        description: "NVIDIA context-management story — conceptual editorial illustration.",
      },
      whatHappened: [
        "NVIDIA researchers gave models control over their own context in NOOA, NVIDIA's open-source agent harness, letting the model decide which history to summarize or retrieve instead of the harness compacting automatically when the window fills. They compared the two approaches on document research and machine learning engineering tasks across context budgets from 8K to 512K tokens.",
      ],
      applications: [
        {
          text: "OfficeQA Pro v2 accuracy for GPT 6.1 rising from 21% to 56% at a 32K budget in one comparison, and up to 15% lower prefill compute per request with KV-cache reuse",
          kind: "demonstrated",
          attribution: "NVIDIA-reported",
        },
        { text: "More efficient long-running research and coding agents", kind: "potential" },
      ],
      realWorldExample:
        "Results are **author-reported, benchmark-specific and not universal**. NVIDIA notes that models differ widely in how often and how aggressively they use the context API.",
      source: {
        heading: "Story 2 — NVIDIA: Letting Models Manage Their Own Context",
        body: "Primary sources: NVIDIA Applied AI Research dev note (November 23) and the accompanying arXiv paper. All figures are **NVIDIA-reported**.",
        links: [
          {
            label: "NVIDIA dev note: Letting Models Manage Their Own Context",
            href: "https://nvidia-nemo.github.io/Applied-Research/dev-notes/posts/2026-11-23-model-driven-context-management/",
          },
          { label: "arXiv: Letting Models Manage Their Own Context: Where We Stand", href: "https://arxiv.org/abs/2611.34147" },
        ],
      },
    },
    {
      rank: 3,
      id: "openai-healthcare-configurations",
      date: "2026-11-24",
      headline: "Healthcare model configurations in the OpenAI API",
      posterHeadline: "OpenAI: evidence retrieval for healthcare AI",
      status: "Available to API organisations through the Responses API (first announced November 16)",
      type: "Healthcare / developer platform",
      audienceTags: ["Healthcare", "Developers"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/03-openai-healthcare.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual editorial illustration titled Evidence retrieval for healthcare AI: a clinician and a colleague look at a monitor showing generic document and imaging panels linked to a search workflow. AI-generated artwork with no real patient data, not a product screenshot.",
        caption: "Healthcare configurations — conceptual editorial illustration (AI-generated; no patient data).",
        description: "OpenAI healthcare-configuration story — conceptual editorial illustration.",
      },
      whatHappened: [
        "On November 24, OpenAI's API changelog and model release notes listed four healthcare model configurations for the Responses API — GPT-6 Astra, GPT-6.1 Sol, GPT-6.2 Sol and GPT-6.2 Astra Healthcare. They pair select models with a harness tailored to clinical questions, and when web search is enabled they search a dedicated index of medical sources.",
        "OpenAI first announced the healthcare configuration on November 16; this week's entry is the API availability step.",
      ],
      applications: [
        {
          text: "Official release notes document availability and evidence retrieval with citations",
          kind: "demonstrated",
          attribution: "OpenAI-documented",
        },
        { text: "Clinician-facing evidence review", kind: "potential" },
        { text: "Literature synthesis", kind: "potential" },
      ],
      realWorldExample:
        "**Availability is not clinical validation.** The configurations do not replace professional judgment.",
      source: {
        heading: "Story 3 — OpenAI healthcare model configurations",
        body: "Primary sources: OpenAI's API changelog and model release notes (November 24), and OpenAI's November 16 announcement. Any quality comparisons are **OpenAI-reported**.",
        links: [
          { label: "OpenAI API changelog", href: "https://developers.openai.com/api/docs/changelog" },
          { label: "OpenAI Help Center: Model release notes", href: "https://help.openai.com/en/articles/9624314-model-release-notes" },
          {
            label: "OpenAI: More ways to move care forward with ChatGPT for Healthcare (Nov 16)",
            href: "https://openai.com/index/more-ways-to-move-care-forward-with-chatgpt-for-healthcare/",
          },
        ],
      },
    },
    {
      rank: 4,
      id: "nvidia-microduck-navigation",
      date: "2026-11-24",
      headline: "NVIDIA Microduck: simulation to physical robotics",
      posterHeadline: "NVIDIA Microduck: train navigation without retraining walking",
      status: "Published workflow and tutorial",
      type: "Robotics / sim-to-real",
      audienceTags: ["Robotics"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/04-nvidia-microduck.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual editorial illustration titled Train navigation without retraining walking: a small duck-faced robot shown in a simulated grid world and again in a warehouse beside green cubes. A generic robot metaphor, not the actual Microduck design.",
        caption: "Microduck — conceptual editorial illustration (AI-generated; not the real robot's design).",
        description: "NVIDIA Microduck story — conceptual editorial illustration.",
      },
      whatHappened: [
        "NVIDIA published a workflow that adds obstacle avoidance to the Microduck robot without changing its existing walking policy. A separate navigation policy, trained in simulation with Isaac Lab and Newton, uses the robot's time-of-flight sensor to adjust the velocity commands sent to the frozen walking policy.",
      ],
      applications: [
        {
          text: "Navigation policy trained in simulation; real-robot footage shows Microduck steering around cones, with a person choosing the direction by gamepad",
          kind: "demonstrated",
          attribution: "NVIDIA",
        },
        { text: "Reusable robot skills", kind: "potential" },
        { text: "Modular navigation controllers", kind: "potential" },
      ],
      realWorldExample:
        "A **supervised demonstration does not establish general autonomous navigation reliability**. The post reports no quantitative hardware success rates.",
      source: {
        heading: "Story 4 — NVIDIA Microduck obstacle avoidance",
        body: "Primary source: NVIDIA's November 24 post on the Hugging Face blog. Hardware results are shown as footage only; no success rates are reported.",
        links: [
          {
            label: "Hugging Face blog (NVIDIA): Microduck Obstacle Avoidance — A Sim2Real Workflow",
            href: "https://huggingface.co/blog/nvidia/microduck-obstacle-avoidance",
          },
        ],
      },
    },
    {
      rank: 5,
      id: "pydantic-pax-harness",
      date: "2026-11-25",
      headline: "Pydantic Pax and Harness beta",
      posterHeadline: "Pydantic Pax: build agents from reusable components",
      status: "Beta, on the road to 1.0",
      type: "Agent tools / coding agents",
      audienceTags: ["Developers", "Agents"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/05-pydantic-harness.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual editorial illustration titled Build agents from reusable components: modular blocks for code, data, settings and checklists connect into a central hub with a test-and-verify loop. AI-generated artwork, not a product screenshot.",
        caption: "Pydantic Pax and Harness — conceptual editorial illustration (AI-generated).",
        description: "Pydantic Pax story — conceptual editorial illustration.",
      },
      whatHappened: [
        "Pydantic introduced Pax, a terminal coding agent built on its modular Harness SDK, alongside the Harness beta. In Pax, the coding agent itself, sandboxes, MCP and tracing are all plugins, and Pax can also run any existing Pydantic AI agent.",
      ],
      applications: [
        {
          text: "The beta exposes plugin-based components for coding, sandboxing, tool integration and tracing; more than 100 capabilities are available",
          kind: "demonstrated",
          attribution: "Pydantic-reported",
        },
        { text: "Reusable agent components", kind: "potential" },
        { text: "More observable engineering workflows", kind: "potential" },
      ],
      realWorldExample:
        "**Beta interfaces may change**, and component availability is not evidence of task accuracy or security. Pax runs commands and edits files as you, with no sandbox or approval step unless you add one.",
      source: {
        heading: "Story 5 — Pydantic: Introducing Pax and the Pydantic AI Harness beta",
        body: "Primary sources: Pydantic's November 25 announcement and the Pax documentation. Capability counts and any benchmark figures are **Pydantic-reported**.",
        links: [
          { label: "Pydantic: Introducing Pax and the Pydantic AI Harness beta", href: "https://pydantic.dev/articles/pax-harness-beta" },
          { label: "Pydantic docs: Pax", href: "https://pydantic.dev/docs/ai/pax/" },
        ],
      },
    },
  ],
  closingSections: [
    {
      id: "what-actually-changed",
      eyebrow: "The bigger picture",
      heading: "What actually changed?",
      body: [
        "**Reliability is a property of the complete system, not only the model.** Measure task success, resource consumption, evidence quality and failure recovery separately.",
      ],
    },
    {
      id: "builders-corner",
      eyebrow: "Builder's corner",
      heading: "Compare two context budgets",
      body: [
        "Compare two context budgets on a fixed set of tasks. Record correctness, input tokens and latency; inspect failures rather than assuming the cheapest run is best.",
      ],
      after: ["This is a proposed exercise. SSK AI Hub has not run it and claims no results."],
    },
    {
      id: "reader-question",
      eyebrow: "Your turn",
      heading: "Reader question",
      body: ["Would you choose a **stronger model** or a **more thoroughly evaluated system**?"],
    },
  ],
  poster: {
    brand: "SSK AI",
    title: "The Next AI Challenge: Proving What Actually Works",
    dateLabel: "November 22–28, 2026",
    headlines: [
      "UK AISI: how you test changes what you measure",
      "NVIDIA: let agents manage their own context",
      "OpenAI: evidence retrieval for healthcare AI",
      "NVIDIA Microduck: train navigation without retraining walking",
      "Pydantic Pax: build agents from reusable components",
    ],
    theme: "5 developments • Evidence over hype",
  },
  generalSourceNote:
    "Source review: November 28–29, 2026; research cutoff the afternoon of November 28 (US Central), so this is not an exhaustive end-of-week scan. This is a curated briefing of five developments. Figures are reported by the named organisations, not independent measurements; no hands-on test was conducted. Potential applications and the builder's exercise are editorial proposals. Considered but left out: PosteriorBench (preprint submitted November 19), Stanford TRACER (announced November 20) and GPT-6.2 Astra/Sol (November 17, covered in the November 15–21 edition). All illustrations are original AI-generated conceptual artwork, not product photos, clinical screenshots or benchmark charts.",
};
