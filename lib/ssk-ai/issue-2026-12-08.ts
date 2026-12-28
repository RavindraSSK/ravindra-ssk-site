import type { SskAiIssue } from "./types";

/**
 * Editorial source: the SSK AI Hub December 2026 Week 1 package, V2
 * (01_research_fact_pack.md, 02_final_publication.md, issue-data.json,
 * 03_visual_manifest.md, 07_seo_metadata.md). Coverage December 1–7, 2026;
 * research cutoff December 7, 12:41 PM US Central. Copy is the package's final
 * publication text, mapped onto the existing SskAiIssue fields; no claims added.
 *
 * Mapping notes:
 * - Seven grouped lead stories and three briefs, as supplied. Brief ids carry their
 *   date so the newsroom calendar can list them on the right day.
 * - Story dates are announcement dates. Ai2 also lists December 1 (DR Tulu 2) and
 *   December 3 (Molmo 3); Google health also lists December 3 (MedGemma 2).
 * - Edition number 17 continues the weekly series (Nov 22–28 was No. 16); the
 *   package's "Week 1" is the week of December, as on the covers.
 * - The reader quiz is rendered as text questions with answers: the site has no quiz
 *   component, and the package marks the interactive quiz as optional.
 *
 * Visuals: the seven story illustrations are the package's V2 WebP files, unmodified.
 * The website cover and 1200×630 share card are the package covers with the repo's
 * approved logo (public/branding/logo-light.png) placed beside the title, resized
 * only. All illustrations are conceptual AI-generated artwork, not product
 * screenshots, measurements, clinical evidence or simulation results.
 */

const IMG = "/ssk-ai/2026-12-08";

const COVER_ALT =
  "SSK AI Hub AI Tech Briefing cover for December 1–7, 2026, Week 1, subtitled From AI models to reliable work, with seven illustrated panels for AWS Ergo and Greenlight, Gemini 4 Live, Ai2 DR Tulu 2, MolmoWeb 2 and Molmo 3, Qwen4 and MiniMax M4, CellGemma and MedGemma 2, Mistral Crashtral and Microsoft MAI Transcribe 2.5, and a panel reading 7 lead stories, 3 additional briefs. Conceptual AI-generated artwork, not product screenshots.";

export const issueDecember8_2026: SskAiIssue = {
  slug: "ai-technology-updates-december-1-7-2026",
  edition: {
    kind: "weekly",
    number: 17,
    volume: 1,
    periodStart: "2026-12-01",
    periodEnd: "2026-12-07",
    periodLabel: "December 1–7, 2026",
  },
  datePublished: "2026-12-08",
  dateLabel: "December 8, 2026",
  cardTitle: "SSK AI: From AI Models to Reliable Work",
  title: "AI Technology Updates: December 1–7, 2026 — From AI Models to Reliable Work",
  heading: "From AI Models to Reliable Work",
  seoTitle: "December 1–7, 2026 AI Technology Updates | SSK AI Hub",
  seoDescription:
    "Seven AI developments from AWS, Google, Ai2, Qwen, MiniMax, Mistral and Microsoft, plus three briefs on trustworthy AI and agent interoperability.",
  schemaType: "NewsArticle",
  tocHeading: "Table of contents",
  theme: "The common thread is not a single winning model; it is the system built around the model.",
  hero: {
    kind: "editorial-image",
    src: `${IMG}/00-december-week1-horizontal.webp`,
    width: 1600,
    height: 900,
    alt: COVER_ALT,
    caption: "Week 1: from AI models to reliable work. Original AI-generated conceptual artwork.",
    description:
      "Original SSK AI Hub editorial cover for the December 1–7, 2026 edition — conceptual artwork, not official product images.",
  },
  socialImage: {
    src: `${IMG}/09-december-week1-social-1200x630.webp`,
    width: 1200,
    height: 630,
    alt: COVER_ALT,
  },
  storyLabels: {
    happened: "What happened",
    matters: "Why it matters",
    example: "Picture this (proposed example)",
    takeaway: "Developer takeaway",
  },
  readingListLabels: { title: "The week in 60 seconds", detail: "In short" },
  opening: [
    "December opened with a practical question: can AI systems complete useful work while staying fast, affordable, auditable and within their intended scope? This week brought new model options, real-time voice, open research agents, scientific modeling and better transcription. The common thread is not a single winning model; it is the system built around the model.",
    "Coverage: December 1–7, 2026. Research cutoff: December 7 at 12:41 PM US Central, so later December 7 announcements may not be included. Figures are reported by the named organisations; every “Picture this” scenario is a proposed example, not a result.",
  ],
  relatedReading: [
    "Catch up on the ",
    { href: "/ssk-ai/tech-news/ai-technology-updates-november-22-28-2026", label: "November 22–28 briefing" },
    ", or browse every edition on the ",
    { href: "/ssk-ai/tech-news", label: "SSK AI Tech News" },
    " desk.",
  ],
  readingList: [
    { storyId: "aws-ergo-greenlight", development: "AWS Ergo + Greenlight", announced: "December 1", question: "Open models, controlled agents" },
    { storyId: "gemini-4-live", development: "Gemini 4 Live & Live Translate", announced: "December 2", question: "Real-time voice and translation" },
    { storyId: "ai2-open-agents", development: "Ai2 DR Tulu 2, MolmoWeb 2 & Molmo 3", announced: "December 1–3", question: "Reproducible research and visual agents" },
    { storyId: "qwen4-minimax-m4", development: "Qwen4-35B-A3B & MiniMax M4", announced: "December 4", question: "Sparse open-weight model choices" },
    { storyId: "cellgemma-medgemma-2", development: "CellGemma & MedGemma 2", announced: "December 1 and 3", question: "Research and offline clinical-tool development" },
    { storyId: "mistral-crashtral", development: "Mistral Crash Dynamics (Crashtral)", announced: "December 3", question: "Physics-informed engineering models" },
    { storyId: "mai-transcribe-2-5", development: "Microsoft MAI Transcribe 2.5", announced: "December 3", question: "Speech recognition and speaker attribution" },
  ],
  stories: [
    {
      rank: 1,
      id: "aws-ergo-greenlight",
      date: "2026-12-01",
      headline: "AWS Ergo + Greenlight",
      posterHeadline: "AWS: open models, controlled agents",
      status: "Model release + preview",
      type: "Models / agent governance",
      audienceTags: ["Developers", "Agents"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/01-aws-ergo-greenlight.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual orange and graphite illustration titled AWS Ergo & Greenlight, Open Models for Controlled Agents: a coding agent on a laptop sends a tool action request to a policy checkpoint, which routes one path to Permitted (Execute) and another to Denied (Blocked). AI-generated artwork, not an AWS interface.",
        caption: "Conceptual policy checkpoint separating permitted from blocked requests. Greenlight is a preview, not a deployment guarantee. AI-generated illustration.",
        description: "AWS Ergo and Greenlight story — conceptual editorial illustration.",
      },
      whatHappened: [
        "AWS introduced Ergo, an open-weight model aimed at coding and professional agent workflows, and Greenlight, a preview of policy controls for agent actions. AWS lists Ergo on Bedrock and offers downloadable weights. Its published Bedrock rates are $1 per million input tokens, $3 per million output tokens and $0.03 per million cached input tokens.",
      ],
      whyItMatters:
        "A model that can call tools still needs boundaries. Keeping policy enforcement separate from model-generated instructions makes the allowed actions more explicit and easier to audit.",
      realWorldExample:
        "A coding assistant proposes a change; a policy layer checks whether the requested operation is allowed, then the permitted tool runs. A person reviews the result.",
      developerTakeaway:
        "Evaluate approved completions, cost per accepted task and blocked unauthorized requests. Preview availability, region and hardware costs can differ.",
      source: {
        heading: "Story 1 — AWS Ergo + Greenlight",
        body: "Primary sources: AWS's re:Invent announcement, the Ergo model card, Ergo product pricing and the Greenlight product page. Prices are **AWS-published** Bedrock rates; Greenlight is a **preview**.",
        links: [
          { label: "AWS re:Invent announcement", href: "https://aws.amazon.com/blogs/aws/aws-builds-for-more-ambitious-agents/" },
          { label: "Ergo model card", href: "https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0.html" },
          { label: "Ergo product pricing", href: "https://aws.amazon.com/products/ergo/" },
          { label: "Greenlight product", href: "https://aws.amazon.com/greenlight/" },
        ],
      },
    },
    {
      rank: 2,
      id: "gemini-4-live",
      date: "2026-12-02",
      headline: "Gemini 4 Live & Live Translate",
      posterHeadline: "Gemini 4 Live: real-time voice and translation",
      status: "Rolling out",
      type: "Voice / translation",
      audienceTags: ["Developers", "Voice"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/02-gemini-4-live.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual daylight café illustration titled Gemini 4 Live with a Live Translate label: two people talk across a table while speech bubbles reading नमस्ते! and Hello! connect through a glowing globe and audio waveform. AI-generated artwork, not a measured translation result.",
        caption: "A hypothetical translated conversation, not a measured translation result. AI-generated illustration.",
        description: "Gemini 4 Live story — conceptual editorial illustration.",
      },
      whatHappened: [
        "Google introduced Gemini 4 Live and Gemini 4 Live Translate. The company reports that Live cuts initial audio latency by more than threefold relative to Gemini 3.8 Live, and describes speech translation across more than 70 languages. Live is available in the Gemini app and Antigravity; the developer and translation surfaces are rolling out.",
      ],
      whyItMatters:
        "A voice assistant is judged by conversation timing as well as answer quality. Faster first audio does not automatically mean faster completion or accurate translation.",
      realWorldExample:
        "A multilingual student group tests short ordinary phrases and compares the translated meaning, timing and interruptions against a human reference.",
      developerTakeaway:
        "Measure time to first audio, total response time, semantic accuracy and interruption recovery. Do not use unreviewed translation for high-stakes instructions.",
      source: {
        heading: "Story 2 — Gemini 4 Live & Live Translate",
        body: "Primary source: Google's announcement. The latency improvement is **Google-reported**; developer and translation surfaces are **rolling out**.",
        links: [
          {
            label: "Google announcement",
            href: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/",
          },
        ],
      },
    },
    {
      rank: 3,
      id: "ai2-open-agents",
      date: "2026-12-02",
      additionalDates: ["2026-12-01", "2026-12-03"],
      headline: "Ai2 DR Tulu 2, MolmoWeb 2 & Molmo 3",
      posterHeadline: "Ai2: open research and visual agents",
      status: "Open research releases",
      type: "Open models / agents",
      audienceTags: ["Researchers", "Agents"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/03-ai2-open-agents.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual teal and cream research-desk illustration labelled Ai2, DR Tulu 2, MolmoWeb 2 & Molmo 3: a laptop with browser windows and a highlighted street scene for visual grounding, stacked books labelled Multimodal LLMs, Visual Grounding, Web Agents and Open Research, and a research-trail notepad. AI-generated artwork, not Ai2's interface or model output.",
        caption: "Illustrative research and visual grounding, not official UI or actual model output. AI-generated illustration.",
        description: "Ai2 open agents story — conceptual editorial illustration.",
      },
      whatHappened: [
        "Ai2 released DR Tulu 2, a 4B research agent trained in simulated search environments, followed by MolmoWeb 2, a visual browser-agent family trained using supervised learning and reinforcement learning. Ai2 describes about 34,000 browsing trajectories in the MolmoWebMix 2 dataset. Molmo 3 extends open vision-language research toward spatial understanding and grounding.",
      ],
      whyItMatters:
        "Open training resources let researchers examine not only outputs but also the data and evaluation choices behind an agent. Browsing success on a benchmark is not proof of dependable behavior on every site.",
      realWorldExample:
        "On a local mock website, ask an agent to locate a product specification, record the source and stop before submitting any form.",
      developerTakeaway:
        "Track completion, citation correctness, wrong clicks and appropriate refusals; use isolated, authorized test environments.",
      source: {
        heading: "Story 3 — Ai2 DR Tulu 2, MolmoWeb 2 & Molmo 3",
        body: "Primary sources: Ai2's posts for DR Tulu 2 (December 1), MolmoWeb 2 (December 2) and Molmo 3 (December 3). Dataset figures are **Ai2-reported**.",
        links: [
          { label: "DR Tulu 2 — Dec 1", href: "https://allenai.org/blog/dr-tulu2" },
          { label: "MolmoWeb 2 — Dec 2", href: "https://allenai.org/blog/molmoweb2" },
          { label: "Molmo 3 — Dec 3", href: "https://allenai.org/blog/molmo3" },
        ],
      },
    },
    {
      rank: 4,
      id: "qwen4-minimax-m4",
      date: "2026-12-04",
      headline: "Qwen4-35B-A3B & MiniMax M4",
      posterHeadline: "Qwen4 & MiniMax M4: sparse open-weight choices",
      status: "Model releases",
      type: "Open-weight models",
      audienceTags: ["Developers", "Models"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/04-qwen4-minimax-m4.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual indigo and violet illustration titled Qwen4 & MiniMax M4, Open-Weight Models: text, image and code inputs pass through a router to a stack of expert layers, with Qwen4 and MiniMax M4 tiles and a download icon. AI-generated artwork; a generic sparse-routing metaphor, not either model's architecture.",
        caption: "A generic sparse-routing metaphor, not the exact expert count, modalities or architecture of either model. AI-generated illustration.",
        description: "Qwen4 and MiniMax M4 story — conceptual editorial illustration.",
      },
      whatHappened: [
        "The Qwen project lists Qwen4-35B-A3B availability on December 4. MiniMax introduced M4, a multimodal model with company-reported 2.74 trillion total parameters, 66 billion active per token and a one-million-token context window. These are two distinct model releases, not a head-to-head ranking.",
      ],
      whyItMatters:
        "Mixture-of-experts models activate a subset of their parameters per token. Active parameter count is useful but does not equal the memory required for all weights or the cost of a serving system.",
      realWorldExample:
        "Evaluate candidate models on the same small set of coding tasks using identical correctness tests and a realistic deployment budget.",
      developerTakeaway:
        "Record model revision, precision, context length, hardware, latency and successful completions. Check licenses and available checkpoints before deployment.",
      source: {
        heading: "Story 4 — Qwen4-35B-A3B & MiniMax M4",
        body: "Primary sources: the Qwen official repository, MiniMax's M4 release and its training research post. Parameter counts and context length are **MiniMax-reported**.",
        links: [
          { label: "Qwen official repository", href: "https://github.com/QwenLM/Qwen4" },
          { label: "MiniMax M4 release", href: "https://www.minimax.io/blog/m4" },
          { label: "MiniMax training research", href: "https://www.minimax.io/blog/forge-v2" },
        ],
      },
    },
    {
      rank: 5,
      id: "cellgemma-medgemma-2",
      date: "2026-12-01",
      additionalDates: ["2026-12-03"],
      headline: "CellGemma & MedGemma 2",
      posterHeadline: "CellGemma & MedGemma 2: research and clinical-tool development",
      status: "Research / developer release",
      type: "Science / health AI",
      audienceTags: ["Researchers", "Health AI"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/05-google-science-health.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual teal and magenta microscopy illustration titled CellGemma & MedGemma 2: a researcher at a microscope beside a monitor of magenta cell imagery, document cards flowing to a review checkmark, and a clinician reviewing on a screen. AI-generated artwork, not clinical imagery or validation.",
        caption: "Conceptual research and review, not clinical validation or patient diagnosis. AI-generated illustration.",
        description: "CellGemma and MedGemma 2 story — conceptual editorial illustration.",
      },
      whatHappened: [
        "Google introduced CellGemma on December 1 to predict cellular responses for research, and released MedGemma 2 on December 3 for health AI developers. Google describes MedGemma 2 as a Gemma 4-based model intended to support clinician-facing tools, including offline workflows.",
      ],
      whyItMatters:
        "Specialized models may help researchers prioritize hypotheses and developers prototype information retrieval tools. Neither model is evidence of clinical effectiveness, regulatory authorization or a proven treatment.",
      realWorldExample:
        "A research team evaluates cell-response predictions against held-out experimental measurements; a developer uses synthetic records to test source citation.",
      developerTakeaway:
        "Use research data or synthetic records, report uncertainty and require independent validation. Do not treat these tools as medical advice or diagnosis.",
      source: {
        heading: "Story 5 — CellGemma & MedGemma 2",
        body: "Primary sources: Google's CellGemma announcement (December 1) and model page, and the MedGemma 2 announcement (December 3). These are **research and developer releases**, not clinical products.",
        links: [
          { label: "CellGemma announcement", href: "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/" },
          { label: "CellGemma model page", href: "https://deepmind.google/models/gemma/cellgemma/" },
          { label: "MedGemma 2 announcement", href: "https://blog.google/innovation-and-ai/technology/health/medgemma-2/" },
        ],
      },
    },
    {
      rank: 6,
      id: "mistral-crashtral",
      date: "2026-12-03",
      headline: "Mistral Crash Dynamics (Crashtral)",
      posterHeadline: "Mistral Crashtral: physics-informed engineering models",
      status: "Engineering model announcement",
      type: "Science / engineering AI",
      audienceTags: ["Engineers", "Science"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/06-mistral-crashtral.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual industrial-blue illustration titled Mistral Crashtral: a car in a test hall rendered half as a wireframe and half with a rainbow deformation heatmap on its crumpled front, with car outlines on wall monitors. AI-generated artwork, not simulation data or a safety test.",
        caption: "Illustrative deformation, not actual simulation data or a completed safety test. AI-generated illustration.",
        description: "Mistral Crashtral story — conceptual editorial illustration.",
      },
      whatHappened: [
        "Mistral announced Crashtral, a physics foundation model in its Forged family focused on automotive crash-response modeling. The announcement positions it as a way to accelerate exploration during engineering design.",
      ],
      whyItMatters:
        "Fast surrogate predictions could help engineers screen alternatives before costly conventional simulation. They are not a substitute for validated simulation, physical testing or safety certification.",
      realWorldExample:
        "In a research benchmark, engineers compare model predictions with trusted simulations for held-out design variations, inspecting where the approximation breaks down.",
      developerTakeaway:
        "Measure error, out-of-distribution behavior and uncertainty. Treat the illustration as a simulation concept, not evidence of a real vehicle safety rating.",
      source: {
        heading: "Story 6 — Mistral Crash Dynamics (Crashtral)",
        body: "Primary source: Mistral's technical announcement. Its positioning is **Mistral's**; no safety rating or certification is implied.",
        links: [{ label: "Mistral technical announcement", href: "https://mistral.ai/news/mistral-crash-dynamics/" }],
      },
    },
    {
      rank: 7,
      id: "mai-transcribe-2-5",
      date: "2026-12-03",
      headline: "Microsoft MAI Transcribe 2.5",
      posterHeadline: "MAI Transcribe 2.5: speech recognition and speaker attribution",
      status: "Speech model release",
      type: "Speech / transcription",
      audienceTags: ["Developers", "Voice"],
      leadImage: {
        kind: "editorial-image",
        src: `${IMG}/07-mai-transcribe-25.webp`,
        width: 1600,
        height: 900,
        alt: "Conceptual blue and violet explainer titled Microsoft MAI Transcribe 2.5, From recorded conversation to a readable transcript: two people speak into studio microphones above two speaker waveforms, and an arrow leads to a speaker-labeled transcript marked Illustrative example with three timestamped lines. The dialogue and timestamps are fictional, not an official interface or model output.",
        caption: "An illustrative sample transcript with fictional dialogue and timestamps — not an official Microsoft interface or a measured model result. AI-generated studio scene.",
        description: "Microsoft MAI Transcribe 2.5 story — conceptual editorial illustration.",
      },
      whatHappened: [
        "Microsoft introduced MAI Transcribe 2.5 for speech recognition, speaker diarization and timestamps. Microsoft lists $0.10 per audio hour and reports a 4.5% average word error rate on FLEURS across 64 evaluated languages, along with improved speaker attribution versus its earlier model.",
      ],
      whyItMatters:
        "Getting the words right is only half the problem in multi-speaker audio. Incorrectly attributing a statement can change the meaning of a transcript.",
      realWorldExample:
        "Record a short, consented or synthetic two-speaker dialogue, annotate the reference text and speaker turns, then evaluate the output.",
      developerTakeaway:
        "Check word errors, speaker-label errors, timestamp alignment and correction effort. Published benchmark performance does not guarantee results on noisy recordings.",
      source: {
        heading: "Story 7 — Microsoft MAI Transcribe 2.5",
        body: "Primary sources: Microsoft AI's release post and model page. Price and word error rate are **Microsoft-reported**.",
        links: [
          { label: "Microsoft AI release", href: "https://microsoft.ai/news/mai-transcribe-2-5/" },
          { label: "Microsoft model page", href: "https://microsoft.ai/models/mai-transcribe-2-5/" },
        ],
      },
    },
  ],
  briefs: {
    heading: "Three short updates",
    items: [
      {
        id: "brief-2026-12-02-mistral-content-authenticity",
        date: "December 2, 2026",
        isoDate: "2026-12-02",
        title: "Mistral content authenticity",
        body: [
          "Mistral introduced output marking and detection using watermarking and C2PA metadata, with serverless availability described in its documentation. Provenance signals support transparency but are not proof that every unmarked item is human-made.",
        ],
        source: {
          heading: "Brief — Mistral content authenticity",
          body: "Primary sources: Mistral's announcement and its watermarking documentation.",
          links: [
            { label: "Mistral announcement", href: "https://mistral.ai/news/content-authenticity/" },
            { label: "Documentation", href: "https://docs.mistral.ai/inference/watermarking/" },
          ],
        },
      },
      {
        id: "brief-2026-12-03-openai-alignment-measurement",
        date: "December 3, 2026",
        isoDate: "2026-12-03",
        title: "OpenAI alignment measurement",
        body: [
          "OpenAI described three complementary evaluation approaches: predesigned tests, monitoring real use and adversarial auditing with AI agents. This is a research and evaluation-method update, not a new model launch or evidence that all failures are solved.",
        ],
        source: {
          heading: "Brief — OpenAI alignment measurement",
          body: "Primary source: OpenAI's research post.",
          links: [{ label: "OpenAI research", href: "https://openai.com/index/how-we-measure-alignment/" }],
        },
      },
      {
        id: "brief-2026-12-07-agent-interoperability-report",
        date: "December 7, 2026 · Reported",
        isoDate: "2026-12-07",
        title: "Agent interoperability consortium — reported",
        body: [
          "Reuters, citing Bloomberg, reported that NVIDIA, Microsoft and OpenAI are forming a consortium intended to help different agents exchange data. Treat this as an outlet-reported initiative, not a shipped shared standard; confirm primary announcement and availability before strengthening the claim.",
        ],
        source: {
          heading: "Brief — Agent interoperability consortium (reported)",
          body: "Source: a Reuters report citing Bloomberg, December 7, 17:31 UTC. **Outlet-reported**; no primary announcement is linked.",
          links: [
            {
              label: "Reuters report (Dec 7, 17:31 UTC)",
              href: "https://www.reuters.com/business/nvidia-openai-microsoft-form-consortium-make-ai-agents-interoperable-bloomberg-2026-12-07/",
            },
          ],
        },
      },
    ],
  },
  closingSections: [
    {
      id: "weekend-experiment",
      eyebrow: "Builder's corner",
      heading: "Weekend experiment: compare successful work",
      body: [
        "Pick ten non-sensitive tasks with known answers. Keep prompts and tool permissions fixed. Record completed tasks, verified answers, corrections, latency and spend. Calculate **cost per verified success = total spend / verified successes** (undefined if no successes). Compare on the same workload; do not treat the result as a universal ranking.",
      ],
      after: ["This is a proposed exercise. SSK AI Hub has not run it and claims no results."],
    },
    {
      id: "reader-quiz",
      eyebrow: "Your turn",
      heading: "Three-question reader quiz",
      body: [
        "**1. What does a separate policy layer check?** A) Font size · B) Whether an action is permitted · C) GPU brand · D) Context color",
        "**2. Which metric matters for multi-speaker transcripts?** A) Speaker attribution · B) Number of model parameters only · C) Screen size · D) Prompt length only",
        "**3. Can a fast physics surrogate replace all physical safety testing?** A) Yes · B) Only if it is open weight · C) No · D) Always with a large context window",
      ],
      after: ["Answers: 1B, 2A, 3C."],
    },
    {
      id: "keep-exploring",
      eyebrow: "Keep exploring",
      heading: "More from SSK AI Hub",
      body: [
        "Read the [Monthly Reviews](https://sskaihub.ravindrassk.com/monthly), compare models with the [AI Model Finder](https://sskaihub.ravindrassk.com/tools/ai-model-finder), or [subscribe on LinkedIn](https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7499897597944410112).",
      ],
    },
  ],
  poster: {
    brand: "SSK AI",
    title: "From AI Models to Reliable Work",
    dateLabel: "December 1–7, 2026",
    headlines: [
      "AWS: open models, controlled agents",
      "Gemini 4 Live: real-time voice and translation",
      "Ai2: open research and visual agents",
      "Qwen4 & MiniMax M4: sparse open-weight choices",
      "CellGemma & MedGemma 2: research and clinical-tool development",
      "Mistral Crashtral: physics-informed engineering models",
      "MAI Transcribe 2.5: speech recognition and speaker attribution",
    ],
    theme: "7 lead stories • 3 briefs",
  },
  generalSourceNote:
    "Coverage: December 1–7, 2026; dates are announcement or release dates. Research cutoff: December 7, 12:41 PM US Central, so this is not an exhaustive end-of-week scan. Every lead story links its primary sources; the December 7 consortium brief is outlet-reported (Reuters, citing Bloomberg). Figures are reported by the named organisations, not independent measurements, and no benchmarks were rerun. “Picture this” scenarios, the weekend experiment and the quiz are editorial proposals. Considered but left out: November 30 releases (Olmicro; Mistral Clipstral, covered in the November review). All illustrations are original AI-generated conceptual artwork, not product screenshots, benchmark charts, clinical evidence, simulation data or safety tests.",
};
