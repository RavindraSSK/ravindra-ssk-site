import type { SskAiIssue, SskAiStory } from "./types";

/**
 * Editorial source: the SSK AI Hub December 2026 Week 2 interactive package
 * (01-research.md fact pack, 02-publication.md, 03-visuals.md, 04-deployment.md,
 * 05-social.md, interactive-lab.html). Coverage December 8–14, 2026; research checked
 * December 14, so later December 14 announcements may be missing.
 *
 * Mapping notes:
 * - Story copy is 02-publication.md verbatim, checked line by line against the fact
 *   pack: "What changed" → whatHappened, "Why it matters and where it fits" (always
 *   an illustrative application, never a documented deployment) → realWorldExample,
 *   "Developer takeaway" and "What you can build" → developerTakeaway.
 * - Status/type badges are neutral classifications; no benchmark figures are added.
 * - Primary sources re-verified December 14 on the official pages. Corrections to the
 *   package: Astra now cites OpenAI's announcement + API guide (the package URL was a
 *   generic release-notes index with no Astra entry) and no longer calls persistent
 *   mode "beta"; Ember says Meta *positions* 1.1 as a subagent (Meta publishes no
 *   subagent benchmark); Google's exact names "Gemini Transcribe 1" and "Gemini
 *   Transcribe Live 1" are used throughout.
 * - Edition number 18 continues the weekly series (December 1–7 was No. 17).
 * - Visuals: the package cover (exact SSK AI Hub logo already composited) converted
 *   to WebP at native size; the PNG master stays in the package. Story visuals are the
 *   seven coded workflow diagrams from 03-visuals.md — conceptual, not vendor
 *   architecture.
 * - Interactives are ported from interactive-lab.html. All arithmetic is synthetic,
 *   every scenario fictional, and nothing calls the network or stores data. The
 *   package's three-question static quiz is replaced by a seven-question
 *   interactive quiz (one per story, four plausible options each).
 */

const IMG = "/ssk-ai/2026-12-15";

const COVER_ALT =
  "SSK AI Hub AI Tech Briefing cover for December 8–14, 2026, Week 2, titled Beyond the prompt, subtitled Creative control, scientific discovery and intelligent workflows, with the SSK AI Hub logo and a conceptual desk scene: a studio microphone, a translucent protein structure, a layered-image icon, a robotic hand, paper notes with molecular sketches, and a laptop beside a miniature landscape of wind turbines and solar panels. Conceptual AI-generated artwork, not product screenshots or data.";

const SYNTHETIC = "Conceptual demonstration with synthetic numbers — not vendor data and not a measured result.";

const stories: SskAiStory[] = [
  {
    rank: 1,
    id: "gpt-6-3-astra",
    date: "2026-12-11",
    headline: "GPT-6.3 Astra",
    posterHeadline: "GPT-6.3 Astra: reasoning over audio and video",
    status: "Announced",
    type: "Multimodal reasoning",
    audienceTags: ["Developers"],
    whatHappened: [
      "**OpenAI | December 11.** Direct audio input and agentic video inspection extend reasoning beyond text; a new persistent mode in Codex and the Responses API lets the model keep working on a single task for longer.",
    ],
    realWorldExample:
      "A developer reviewing a screen recording can locate a UI regression and check the relevant segment. This is an illustrative application, not a claim that the workflow has already been deployed.",
    developerTakeaway: [
      "Compare timestamp accuracy against manually annotated clips; require approval before external actions.",
      "**What you can build:** A screen-recording bug report assistant.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "media-inspection",
      caption: "Conceptual workflow: media → inspection → evidence. Not OpenAI's internal architecture.",
    },
    source: {
      heading: "Story 1 — GPT-6.3 Astra",
      body: "Primary sources: OpenAI's announcement and its API guide for gpt-6.3-astra, which describes native audio understanding, agentic video inspection and persistent mode. The announcement page carries no on-page date; December 11 matches OpenAI's own launch post and its developer-community announcement that day. Neither page labels persistent mode as beta.",
      links: [
        { label: "OpenAI announcement", href: "https://openai.com/index/introducing-gpt-6-3-astra/" },
        { label: "OpenAI API guide (gpt-6.3-astra)", href: "https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.3-astra" },
      ],
    },
  },
  {
    rank: 2,
    id: "nano-banana-3",
    date: "2026-12-08",
    headline: "Nano Banana 3",
    posterHeadline: "Nano Banana 3: edit the object, keep the scene",
    status: "Announced",
    type: "Image editing",
    audienceTags: ["Creators", "Developers"],
    whatHappened: [
      "**Google | December 8.** Object-level edits, layer separation and transparent backgrounds make iterative image editing more controllable.",
    ],
    realWorldExample:
      "A designer can revise a product illustration without rebuilding its background. This is an illustrative application, not a claim that the workflow has already been deployed.",
    developerTakeaway: [
      "Measure unintended changes outside the selected region; availability varies and some products are adults-only.",
      "**What you can build:** An editor evaluation using synthetic before/after images and manually defined masks.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "object-edit-compare",
      caption: "Conceptual workflow: image → selected object → edit → compare. Not Google's internal architecture.",
    },
    interactive: {
      kind: "layer-editor",
      id: "lab-layer-editor",
      eyebrow: "Visual playground",
      heading: "Change the object, not the scene",
      intro:
        "A conceptual layer-editing demonstration inspired by Nano Banana 3. Pick a colour: only the vase layer changes. This is coded SVG, not a live AI model.",
      swatches: [
        { label: "Forest", color: "#426b58" },
        { label: "Terracotta", color: "#b96346" },
        { label: "Blue", color: "#355a86" },
      ],
      initialStatus: "Only the vase layer is editable; the background, window, table and plant stay fixed.",
      changedStatus: "Vase colour updated. Window, table and plant unchanged — zero unintended changes outside the selected layer.",
      note: "No model runs here. A real evaluation would compare pixels outside a manually defined mask.",
    },
    source: {
      heading: "Story 2 — Nano Banana 3",
      body: "Primary source: Google's announcement. Google says availability and features **vary by product**, and some products are limited to users 18+.",
      links: [
        {
          label: "Google announcement",
          href: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/",
        },
      ],
    },
  },
  {
    rank: 3,
    id: "muse-ember-1-1",
    date: "2026-12-08",
    headline: "Muse Ember 1.1",
    posterHeadline: "Muse Ember 1.1: cheaper delegation",
    status: "Announced",
    type: "Efficient models / agents",
    audienceTags: ["Developers", "Agents"],
    whatHappened: [
      "**Meta | December 8.** Meta positions Muse Ember 1.1 as a subagent that handles high-volume work for a larger planner, and reports lower long-context serving costs, with a one-million-token context window.",
    ],
    realWorldExample:
      "A research workflow can delegate routine document classification to a smaller model. This is an illustrative application, not a claim that the workflow has already been deployed.",
    developerTakeaway: [
      "Compare total cost per correct result, including retries and cache reads.",
      "**What you can build:** A two-tier document classification router.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "task-router-check",
      caption: "Conceptual workflow: task → router → model → check. Not Meta's internal architecture.",
    },
    interactive: {
      kind: "router-simulator",
      id: "lab-router-simulator",
      eyebrow: "Decision simulator",
      heading: "Can a smaller model save money?",
      intro:
        "Illustrative router arithmetic, not measured Ember performance. Assume 100 tasks, 1 unit per small-model attempt and 5 units per large-model attempt. Every task tries the small model first; escalated tasks also pay for one large attempt.",
      tasks: 100,
      smallCost: 1,
      largeCost: 5,
      defaultEscalationPercent: 25,
      note: SYNTHETIC,
    },
    source: {
      heading: "Story 3 — Muse Ember 1.1",
      body: "Primary source: Meta's research blog. The serving-cost reduction is **Meta-reported**; Meta describes the subagent role but publishes no subagent-specific benchmark.",
      links: [{ label: "Meta research blog", href: "https://research.meta.ai/blog/muse-ember-1-1" }],
    },
  },
  {
    rank: 4,
    id: "gemini-transcribe-1",
    date: "2026-12-10",
    headline: "Gemini Transcribe 1 and Gemini Transcribe Live 1",
    posterHeadline: "Gemini Transcribe 1 & Gemini Transcribe Live 1: batch and live speech",
    status: "Announced",
    type: "Speech recognition",
    audienceTags: ["Developers", "Voice"],
    whatHappened: [
      "**Google | December 10.** Separate batch (Gemini Transcribe 1) and streaming (Gemini Transcribe Live 1) speech recognition models support specialized vocabulary, with up to 1,000 custom terms.",
    ],
    realWorldExample:
      "A lecture captioning system can recognize technical terminology more accurately. This is an illustrative application, not a claim that the workflow has already been deployed.",
    developerTakeaway: [
      "Measure word error rate, term recall and partial-result delay separately.",
      "**What you can build:** A caption quality dashboard using consented or synthetic recordings.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "speech-dual-path",
      caption: "Conceptual workflow: audio → streaming (Gemini Transcribe Live 1) or batch (Gemini Transcribe 1) → text. Not Google's internal architecture.",
    },
    source: {
      heading: "Story 4 — Gemini Transcribe 1 and Gemini Transcribe Live 1",
      body: "Primary source: Google's announcement. The 1,000-term custom vocabulary limit is **Google-stated**.",
      links: [
        {
          label: "Google announcement",
          href: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-transcribe-1/",
        },
      ],
    },
  },
  {
    rank: 5,
    id: "specter3",
    date: "2026-12-08",
    headline: "SPECTER3",
    posterHeadline: "SPECTER3: scientific retrieval by meaning",
    status: "Announced",
    type: "Scientific retrieval",
    audienceTags: ["Researchers", "Students"],
    whatHappened: [
      "**Ai2 | December 8.** A family of embeddings for papers and patents arrives with SPECTER-Bench for scientific retrieval evaluation.",
    ],
    realWorldExample:
      "A literature search can rank papers by conceptual relevance rather than exact keyword overlap. This is an illustrative application, not a claim that the workflow has already been deployed.",
    developerTakeaway: [
      "Compare retrieval recall at a fixed rank against keyword search; verify citations independently.",
      "**What you can build:** A paper discovery tool with a relevance feedback panel.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "semantic-ranking",
      caption: "Conceptual workflow: query → embedding → ranking. Not Ai2's internal architecture.",
    },
    source: {
      heading: "Story 5 — SPECTER3",
      body: "Primary source: Ai2's announcement of SPECTER3 and SPECTER-Bench.",
      links: [{ label: "Ai2 announcement", href: "https://allenai.org/blog/specter3" }],
    },
  },
  {
    rank: 6,
    id: "alphafold-kinome",
    date: "2026-12-10",
    headline: "AlphaFold Kinome",
    posterHeadline: "AlphaFold Kinome: ranked hypotheses, not proof",
    status: "Research release",
    type: "Biology / science",
    audienceTags: ["Researchers"],
    whatHappened: [
      "**Google DeepMind | December 10.** A structure-based model ranks possible kinase interactions and supplies confidence estimates; the release includes over 150 million predictions across six species.",
    ],
    realWorldExample:
      "Researchers can prioritize hypotheses for expert review instead of treating all predictions equally. This is an illustrative application, not a claim that the workflow has already been deployed.",
    developerTakeaway: [
      "Distinguish computational predictions from experimentally confirmed findings.",
      "**What you can build:** An educational visualization of confidence tiers using fictional data.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "confidence-tiers",
      caption: "Conceptual workflow with fictional candidates sorted into confidence tiers. Not DeepMind data or architecture.",
    },
    interactive: {
      kind: "decision-check",
      id: "lab-evidence-detective",
      eyebrow: "Evidence detective",
      heading: "Prediction or proof?",
      question: "A computational model ranks a fictional biological interaction highly. What can you conclude?",
      evidence: {
        title: "Case file · fictional example",
        rows: [
          { label: "Kinase", value: "KX-17 (fictional)" },
          { label: "Target site", value: "Protein Q · serine 204 (fictional)" },
          { label: "Model rank", value: "1 of 40 candidates" },
          { label: "Interaction probability", value: "0.91 — model output" },
          { label: "Lab experiment", value: "Not yet run" },
        ],
      },
      options: [
        {
          label: "It is experimentally confirmed",
          correct: false,
          feedback: "A model prediction is not experimental confirmation.",
        },
        {
          label: "It is a candidate for expert review",
          correct: true,
          feedback: "Confidence helps prioritize hypotheses; it does not establish experimental truth.",
        },
      ],
      note: "The interaction in this question is fictional.",
    },
    source: {
      heading: "Story 6 — AlphaFold Kinome",
      body: "Primary source: Google DeepMind's announcement. The prediction count is **DeepMind-reported**; predictions are computational, not experimental confirmations.",
      links: [
        {
          label: "Google DeepMind announcement",
          href: "https://deepmind.google/blog/alphafold-kinome-mapping-the-internal-wiring-of-the-cell/",
        },
      ],
    },
  },
  {
    rank: 7,
    id: "canos-pst-switch",
    date: "2026-12-11",
    headline: "CANOS-PST and CANOS-Switch",
    posterHeadline: "CANOS: grid congestion in simulation",
    status: "Research — simulated networks",
    type: "Energy / science",
    audienceTags: ["Researchers", "Energy"],
    whatHappened: [
      "**Google DeepMind | December 11.** Physics-constrained machine learning combines graph representations and power-flow modeling to study congestion in simulated electricity networks.",
    ],
    realWorldExample:
      "Energy planners could compare hypothetical renewable-energy scenarios offline. This is an illustrative application, not a claim that the workflow has already been deployed.",
    developerTakeaway: [
      "Evaluate feasibility and constraint violations, not speed alone; research is not live deployment.",
      "**What you can build:** A classroom traffic-flow analogy using a fictional road network, not real grid controls.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "offline-network-sim",
      caption: "Conceptual workflow: fictional traffic network → simulated evaluation. Not real grid controls or DeepMind architecture.",
    },
    source: {
      heading: "Story 7 — CANOS-PST and CANOS-Switch",
      body: "Primary source: Google DeepMind's research post. Work is on **simulated** networks; research is not live deployment.",
      links: [
        {
          label: "Google DeepMind research post",
          href: "https://deepmind.google/blog/canos-pst-and-canos-switch-easing-power-grid-congestion/",
        },
      ],
    },
  },
];

export const issueDecember15_2026: SskAiIssue = {
  slug: "ai-technology-updates-december-8-14-2026",
  edition: {
    kind: "weekly",
    number: 18,
    volume: 1,
    periodStart: "2026-12-08",
    periodEnd: "2026-12-14",
    periodLabel: "December 8–14, 2026",
  },
  datePublished: "2026-12-15",
  dateLabel: "December 15, 2026",
  cardTitle: "SSK AI: Beyond the Prompt",
  title: "AI Technology Updates: December 8–14, 2026 — Beyond the Prompt",
  heading: "Beyond the Prompt: AI Gains Creative Control and Scientific Reach",
  seoTitle: "Beyond the Prompt | SSK AI Hub December Week 2",
  seoDescription:
    "Seven AI developments from December 8–14, covering multimodal reasoning, precise image editing, efficient agents, speech recognition and scientific discovery.",
  schemaType: "NewsArticle",
  tocHeading: "Table of contents",
  theme:
    "The next useful AI system may be a combination of specialized models, evaluation and human judgment.",
  hero: {
    kind: "editorial-image",
    src: `${IMG}/00-december-week2-cover.webp`,
    width: 1600,
    height: 900,
    alt: COVER_ALT,
    caption: "Week 2: beyond the prompt. Original AI-generated conceptual artwork with the SSK AI Hub logo.",
    description:
      "Original SSK AI Hub editorial cover for the December 8–14, 2026 edition — conceptual artwork, not official product images.",
  },
  socialImage: {
    src: `${IMG}/09-december-week2-social-1200x630.webp`,
    width: 1200,
    height: 630,
    alt: COVER_ALT,
  },
  storyLabels: {
    happened: "What changed",
    example: "Why it matters and where it fits (illustrative)",
    takeaway: "Developer takeaway",
  },
  readingListLabels: { title: "The week at a glance", detail: "In short" },
  opening: [
    "This week illustrates a shift from generating answers to controlling edits, finding evidence and reasoning about real-world information. Seven releases show why the next useful AI system may be a combination of specialized models, evaluation and human judgment.",
    "Coverage: December 8–14, 2026. Research checked December 14, so later December 14 announcements may be missing. Every “where it fits” scenario is an illustrative application, not a documented deployment, and every interactive below uses synthetic or fictional data.",
  ],
  relatedReading: [
    "Catch up on the ",
    { href: "/ssk-ai/tech-news/ai-technology-updates-december-1-7-2026", label: "December 1–7 briefing" },
    ", or browse every edition on the ",
    { href: "/ssk-ai/tech-news", label: "SSK AI Tech News" },
    " desk.",
  ],
  openingInteractive: {
    kind: "discovery-map",
    id: "lab-discovery-map",
    eyebrow: "Discovery map",
    heading: "Choose your AI superpower",
    intro: "Seven developments, five interactive experiences. Pick a capability to see what to test, then jump to its story.",
    prompt: "Choose a capability to explore.",
    items: [
      { label: "See & reason", icon: "eye", storyId: "gpt-6-3-astra", detail: "Astra: inspect media and verify timestamps." },
      { label: "Edit precisely", icon: "layers", storyId: "nano-banana-3", detail: "Nano Banana 3: compare selected edits with unchanged regions." },
      { label: "Delegate", icon: "route", storyId: "muse-ember-1-1", detail: "Ember: route routine tasks and measure retries." },
      { label: "Listen", icon: "audio", storyId: "gemini-transcribe-1", detail: "Gemini Transcribe 1 and Gemini Transcribe Live 1: compare term recall and delay." },
      { label: "Discover", icon: "search", storyId: "specter3", detail: "SPECTER3: rank papers by conceptual relevance." },
      { label: "Investigate", icon: "microscope", storyId: "alphafold-kinome", detail: "Kinome: distinguish predictions from experimental evidence." },
      { label: "Simulate", icon: "network", storyId: "canos-pst-switch", detail: "CANOS: evaluate constraints in offline simulations." },
    ],
  },
  readingList: [
    { storyId: "gpt-6-3-astra", development: "GPT-6.3 Astra", announced: "December 11", question: "Reasoning over audio and video" },
    { storyId: "nano-banana-3", development: "Nano Banana 3", announced: "December 8", question: "Controllable, layer-level image edits" },
    { storyId: "muse-ember-1-1", development: "Muse Ember 1.1", announced: "December 8", question: "Cheaper delegation to subagents" },
    { storyId: "gemini-transcribe-1", development: "Gemini Transcribe 1 and Gemini Transcribe Live 1", announced: "December 10", question: "Batch and streaming speech with custom terms" },
    { storyId: "specter3", development: "SPECTER3", announced: "December 8", question: "Scientific retrieval by meaning" },
    { storyId: "alphafold-kinome", development: "AlphaFold Kinome", announced: "December 10", question: "Ranked kinase hypotheses with confidence" },
    { storyId: "canos-pst-switch", development: "CANOS-PST and CANOS-Switch", announced: "December 11", question: "Grid congestion in simulated networks" },
  ],
  stories,
  experiment: {
    id: "build-or-skip-lab",
    eyebrow: "Build-or-Skip Lab",
    heading: "Evidence-first search: keyword or embeddings?",
    intro: "Run this yourself, then let your own numbers decide whether the semantic search is worth building.",
    protocol: [
      "Use 20 public paper abstracts, five queries and manually assigned relevance labels.",
      "Compare keyword search and embeddings with identical queries.",
      "Report recall@5, latency and incorrect citations.",
      "Build if the retrieval gain is useful; otherwise retain the simpler baseline.",
    ],
    baselineLabel: "Keyword search (baseline)",
    candidateLabel: "Embeddings",
    metricLabel: "Recall@5",
    defaultThreshold: 5,
    buildText: "Your run supports building the embedding search — keep checking citations independently.",
    skipText: "Retain the simpler keyword baseline for now.",
    note: "No experimental results are claimed here. The 5-point threshold is only a starting value — set your own.",
  },
  checklist: {
    id: "do-this-week",
    eyebrow: "Take action",
    heading: "Do this week",
    intro: "Tick off a mission when you finish it. Your ticks stay in this tab only.",
    items: [
      { id: "student", audience: "Student", text: "compare keyword and semantic search on ten paper titles; count relevant results." },
      { id: "developer", audience: "Developer", text: "compare two models on ten synthetic classification tasks; record accuracy, latency and retries." },
      { id: "creator", audience: "Creator", text: "evaluate a manually edited image against a synthetic reference; count unintended changes." },
    ],
  },
  quiz: {
    id: "reader-quiz",
    eyebrow: "Knowledge quest",
    heading: "Seven stories, seven questions",
    intro: "One question per story, with plausible wrong answers. Pick one to reveal the explanation and a link back to the story.",
    note: "Answers are checked in your browser; nothing is recorded.",
    questions: [
      {
        prompt:
          "An assistant reports that a UI regression appears at 2:14 in a screen recording. What should you verify before filing the bug?",
        options: [
          "That the bug report's wording sounds confident and specific",
          "That the recording's narration transcript mentions the bug",
          "That the clip at 2:14 actually shows the regression, checked against a hand-annotated reference",
          "That the video was below the model's maximum upload size",
        ],
        answer: 2,
        explanation:
          "A timestamp is evidence only if it points to the right segment. Fluent wording and transcripts can both be wrong about what the video shows; compare against clips a person has annotated.",
        storyId: "gpt-6-3-astra",
      },
      {
        prompt: "You recolour one object with a layer-aware image editor. Which measurement best shows that the edit stayed contained?",
        options: [
          "How many pixels changed outside the object's mask",
          "How closely the new colour matches the prompt",
          "How long the edit took to generate",
          "The resolution of the exported image",
        ],
        answer: 0,
        explanation:
          "Matching the requested colour shows the edit happened; counting changes outside a manually defined mask shows nothing else was touched — the point of object-level editing.",
        storyId: "nano-banana-3",
      },
      {
        prompt:
          "In this page's synthetic router (1 unit per small attempt, 5 per large, every task tries the small model first), above which escalation rate does routing cost more than always using the large model?",
        options: ["20%", "50%", "80%", "95%"],
        answer: 2,
        explanation:
          "100 × 1 + 100 × 5 × r equals 100 × 5 when r = 80%. Even below that, the real test is cost per correct result once retries and errors are counted — cheap but wrong is not cheaper.",
        storyId: "muse-ember-1-1",
      },
      {
        prompt:
          "Lecture captions keep misspelling “electrophoresis”, yet overall word error rate looks low. Which metric isolates the problem?",
        options: [
          "Overall word error rate on a larger test set",
          "Recall of the terms on your custom-vocabulary list",
          "Partial-result delay in streaming mode",
          "Speaker attribution accuracy",
        ],
        answer: 1,
        explanation:
          "Word error rate averages over every word, so a handful of rare technical terms barely move it. Term recall measures exactly the vocabulary you care about; track delay and WER separately.",
        storyId: "gemini-transcribe-1",
      },
      {
        prompt: "You want to compare keyword search with embedding search fairly. What must stay identical between the two runs?",
        options: [
          "The number of documents each method retrieves per second",
          "The tokenizer used to split the documents",
          "The ranking function used to sort results",
          "The queries, the document set and the relevance labels",
        ],
        answer: 3,
        explanation:
          "Recall@k is only comparable when both methods face the same queries, corpus and judgments. Tokenizers and ranking functions are exactly what is allowed to differ.",
        storyId: "specter3",
      },
      {
        prompt: "A structure-based model gives a kinase–site pair a high interaction probability. What is the strongest claim you can make?",
        options: [
          "It is a prioritised hypothesis worth testing experimentally",
          "The phosphorylation is confirmed in living cells",
          "Every lower-ranked kinase for that site can be ruled out",
          "The probability equals the chance an experiment will confirm it",
        ],
        answer: 0,
        explanation:
          "Confidence ranks hypotheses for expert review. It is not experimental confirmation, does not eliminate lower-ranked candidates, and is not a guaranteed hit rate in the lab.",
        storyId: "alphafold-kinome",
      },
      {
        prompt: "In an offline simulation, an ML model proposes grid-switching actions in milliseconds. Which finding should worry you most?",
        options: [
          "Its actions differ from those of a traditional optimizer",
          "Some proposed actions violate line or voltage limits",
          "Its runtime varies by a few milliseconds between runs",
          "It uses fewer parameters than a competing model",
        ],
        answer: 1,
        explanation:
          "A different action can still be valid; an infeasible one cannot. Check constraint violations before speed — and remember a simulation result is not a live-grid deployment.",
        storyId: "canos-pst-switch",
      },
    ],
  },
  closingSections: [
    {
      id: "keep-exploring",
      eyebrow: "Keep exploring",
      heading: "More from SSK AI Hub",
      body: [
        "[Explore SSK AI Hub Tech News](https://sskaihub.ravindrassk.com/tech-news), read the [Monthly Reviews](https://sskaihub.ravindrassk.com/monthly), or [subscribe on LinkedIn](https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7499897597944410112).",
      ],
    },
  ],
  poster: {
    brand: "SSK AI",
    title: "Beyond the Prompt",
    dateLabel: "December 8–14, 2026",
    headlines: stories.map((story) => story.posterHeadline),
    theme: "7 developments • 5 interactive experiences",
  },
  generalSourceNote:
    "Coverage: December 8–14, 2026; dates are announcement or release dates. Research checked December 14, so later December 14 announcements may be missing. Every story links its primary source. Figures and capabilities are as reported by the named organisations; no benchmarks were rerun and none are claimed. Five further items surfaced only by secondary discovery roundups were screened but not primary-verified, and are excluded. “Where it fits” scenarios, the Build-or-Skip Lab, the weekly missions and the quiz are editorial proposals, not documented deployments or results. All interactive arithmetic is synthetic and every interactive scenario is fictional; nothing on this page calls the network or stores your inputs. The cover is original AI-generated conceptual artwork; the diagrams are conceptual workflows, not vendor architecture.",
};
