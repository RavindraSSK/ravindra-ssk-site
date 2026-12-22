import type { SskAiIssue, SskAiStory } from "./types";

/**
 * Editorial source: the SSK AI Hub December 2026 Week 3 package
 * (01-research-fact-pack.md, 02-final-publication.md, 03-visual-manifest.md,
 * 04-cursor-deployment-handoff.md, 06-social-and-seo.md, interactive-lab.html).
 * Coverage December 15–21, 2026. Edition number 19 continues the weekly series
 * (December 8–14 was No. 18).
 *
 * Mapping notes:
 * - Story copy follows 02-final-publication.md. Reported examples stay distinct
 *   from illustrative applications. Availability and limitations stay with the claim.
 * - Primary sources were opened on December 21 evening CT. December 21 had not
 *   closed at draft time, so a final date-boundary check is still a release gate.
 * - Visuals: package cover and 1200×630 social cover converted to WebP at native
 *   size; story PNGs likewise. The SSK AI Hub logo is the package original, copied
 *   unchanged. Artwork is conceptual, not documentary.
 * - Mission Lab is a React port of interactive-lab.html. All timings, audio and
 *   costs are educational examples. The Mission Lab itself does not call the
 *   network or store visitor inputs.
 */

const IMG = "/ssk-ai/2026-12-22";

const COVER_ALT =
  "SSK AI Hub AI Weekly Briefing cover for December 15–21, 2026, Week 3, titled AI in Motion, subtitled See. Create. Act. Discover., with the SSK AI Hub logo and a conceptual studio scene: a microphone, headphones, a phone showing a waveform, a robotic arm, a laptop and notebooks. Conceptual AI-generated artwork, not product screenshots or data.";

const CONCEPTUAL = "Conceptual AI-generated artwork, not a product screenshot or a measured result.";

const stories: SskAiStory[] = [
  {
    rank: 1,
    id: "openai-voyager",
    date: "2026-12-21",
    headline: "OpenAI Voyager: frontier AI as a collaboration program",
    posterHeadline: "OpenAI Voyager: partner access, not a public API",
    status: "Access program",
    type: "Frontier partnership",
    audienceTags: ["Developers", "Researchers"],
    leadImage: {
      kind: "editorial-image",
      src: `${IMG}/01-voyager.webp`,
      width: 1672,
      height: 941,
      alt: "Engineers examining a prototype board",
      caption: `Engineers examining a circuit prototype. ${CONCEPTUAL}`,
      description: "Voyager story — conceptual editorial illustration.",
    },
    whatHappened: [
      "**OpenAI · December 21 · Access program.** OpenAI announced Voyager, a program pairing companies and research teams with emerging model capabilities. Its first model is GPT-Ada. Rather than a conventional self-serve launch, Voyager emphasizes joint work on difficult projects and can develop capabilities tailored to partners.",
    ],
    whyItMatters:
      "Access to stronger models is only part of the engineering problem. The model also needs the right project context, evaluation harness, tools and people who understand the task. A focused partnership can explore capabilities before they become generic product features.",
    realWorldExample:
      "OpenAI's announcement includes early partner accounts from AMD about silicon design and Shopify about difficult engineering work. These are promising accounts published by the provider, not an independently replicated performance comparison.",
    developerTakeaway: [
      "Do not start by asking \"is the new model better?\" Freeze a baseline and define a success condition. Compare candidate outputs under identical constraints, run the available checks, and document what changed.",
      "**Build this:** A reproducible evaluation dossier for a harmless coding task. Record input, configuration, patch, test result, reviewer verdict and unresolved failures. It works with models you can access today; GPT-Ada access is not required.",
      "**Mission 1 — The frontier-access decision:** A partner-only model is announced. Would you build a product that assumes public API access, invent a benchmark, or build an evaluation framework using available models? Choose in the Mission Lab.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "voyager-eval",
      caption:
        "Conceptual workflow: access program → agreed task → candidate result → tests and review → documented evidence. No public API is implied.",
    },
    source: {
      heading: "Story 1 — OpenAI Voyager",
      body: "Primary sources: OpenAI's Voyager announcement and its dated research release index, which lists Voyager on December 21, 2026. GPT-Ada is described as the first model in the program, not as a public ChatGPT or API release. Partner quotes are **provider-published** accounts.",
      links: [
        { label: "Primary source", href: "https://openai.com/index/voyager/" },
        { label: "Dated release index", href: "https://openai.com/research/index/release/" },
      ],
    },
  },
  {
    rank: 2,
    id: "live-duplex",
    date: "2026-12-16",
    additionalDates: ["2026-12-18", "2026-12-21"],
    headline: "AI conversation becomes simultaneous, not sequential",
    posterHeadline: "Duplex assistants: listen while speaking",
    status: "Announced / public preview",
    type: "Real-time audiovisual and audio",
    audienceTags: ["Developers", "Voice"],
    leadImage: {
      kind: "editorial-image",
      src: `${IMG}/02-live-vision.webp`,
      width: 1672,
      height: 941,
      alt: "Person using a phone camera during a craft task",
      caption: `Person talking to a camera-based assistant while working. ${CONCEPTUAL}`,
      description: "Live conversation story — conceptual editorial illustration.",
    },
    whatHappened: [
      "**Google DeepMind · Dec 16; OpenAI · Dec 18; Mistral · Dec 21 · Real-time audiovisual and audio models.** Gemini Live Duplex 1 and GPT-Live-1.2 process live audiovisual information while producing speech. Google also introduced Gemini Live 1 for production dialogue workloads. This differs from a pipeline that waits for a user turn to finish before the assistant begins and suspends visual processing during output.",
      "**A complementary release:** Mistral introduced Voxtral 3.1 on December 21 in hosted public preview. Its four audio variants include batch and streaming transcription and speech synthesis. End-of-turn detection and explicit flushing in the streaming variant give application developers more control over when partial speech becomes text; this is an audio pipeline component, not the same as a model with continuous video understanding.",
    ],
    whyItMatters:
      "Real work is rarely a sequence of perfectly separated turns. A person might change a displayed screen, correct an earlier instruction or ask a follow-up while the assistant is talking. Simultaneous interaction makes those changes available to the model sooner, though it still may misunderstand them.",
    realWorldExample:
      "OpenAI reports that Be My Eyes has tested GPT-Live-1.2 for visual assistance in everyday activities. That is a concrete trial, not a guarantee of safe or correct assistance in arbitrary environments. The release itself notes errors with small text, rapid movement and missed steps.",
    developerTakeaway: [
      "Test the interaction, not just the transcript. Measure interruption handling, turn latency, visual grounding, mistakes under changing context and whether the model recognizes a correction. Avoid transmitting private screen or camera content without consent.",
      "**Build this:** A visual tutorial helper for a mock dashboard. Use a prerecorded synthetic scene with known changes; annotate timestamps and have the assistant identify what changed. Never make consequential actions on the user's behalf without permission.",
      "**Mission 2 — Conversation timeline:** Play two fictional conversations, one turn-based and one simultaneous. Inspect where a late user correction is observed. This visualization is scripted, not a measured latency benchmark.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "duplex-overlap",
      caption:
        "Conceptual comparison of turn-based and simultaneous dialogue. Timing is fictional, not a measured latency benchmark.",
    },
    source: {
      heading: "Story 2 — Live conversation and Voxtral 3.1",
      body: "Primary sources: Google's Gemini Live 1 / Duplex 1 announcement (December 16), OpenAI's GPT-Live-1.2 announcement and system card (December 18), and Mistral's Voxtral 3.1 release note (December 21, hosted public preview). Be My Eyes testing and the listed live-video limitations are **OpenAI-reported**.",
      links: [
        {
          label: "Google announcement",
          href: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/",
        },
        { label: "OpenAI announcement", href: "https://openai.com/index/introducing-gpt-live-1-2/" },
        { label: "System card", href: "https://deploymentsafety.openai.com/gpt-live-1-2" },
        {
          label: "Mistral audio release",
          href: "https://docs.mistral.ai/resources/release-notes/2026-12-21-voxtral-3-1-audio-family",
        },
      ],
    },
  },
  {
    rank: 3,
    id: "lyria-4",
    date: "2026-12-15",
    headline: "Lyria 4 turns music generation into an editing process",
    posterHeadline: "Lyria 4: revise one layer, keep the rest",
    status: "Rolling out",
    type: "Generative music",
    audienceTags: ["Creators", "Developers"],
    leadImage: {
      kind: "editorial-image",
      src: `${IMG}/03-lyria.webp`,
      width: 1672,
      height: 941,
      alt: "Studio producer adjusting a mix",
      caption: `Producer adjusting a mixer in a recording studio. ${CONCEPTUAL}`,
      description: "Lyria 4 story — conceptual editorial illustration.",
    },
    whatHappened: [
      "**Google DeepMind · Dec 15 · Generative music.** Lyria 4 constructs a timestamped musical outline before rendering sound. This outline organizes sections, tempo, instrumentation and transitions. Google describes support for audio references, changing an individual instrument layer, rewriting part of a track and translating lyrics while preserving the melodic framework. It is launching across Flow Music and selected Gemini developer and consumer surfaces, with access varying by plan and feature.",
    ],
    whyItMatters:
      "The cost of creation is often the cost of revision. A musician may like a melody and the backing track but dislike one section; restarting every time discards useful work. A structured plan makes targeted iteration possible.",
    realWorldExample:
      "**Practical example (illustrative):** A creator records an original humming melody, builds a short background track around it, and revises only the percussion. Compare each version against the same melody before exporting. Use your own material or material you have permission to use.",
    developerTakeaway: [
      "Treat edits as constrained operations. Track which region should change and which regions should be preserved. For audio, compare continuity, timing, arrangement and listener preference; do not assume unrelated stems remain exactly identical.",
      "**Build this:** A small production journal that stores an original idea, target section, revision instructions and human listening notes.",
      "**Mission 3 — Mini stem studio:** Toggle three synthetic instrument lanes, press Play to hear an original simple loop, and change the accompaniment without altering the melody pattern. No real AI generation or copyrighted song is used.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "lyria-edit-loop",
      caption:
        "Conceptual editing loop: outline → render → change one layer → preserve the rest → listen. Not a claim that every stem stays identical.",
    },
    source: {
      heading: "Story 3 — Lyria 4",
      body: "Primary sources: Google DeepMind's Lyria 4 research post and the Flow Music product announcement, both dated December 15, 2026. Access **varies by plan and feature**; some upload and edit capabilities are still forthcoming.",
      links: [
        {
          label: "Primary source",
          href: "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/",
        },
        {
          label: "Product availability",
          href: "https://blog.google/innovation-and-ai/models-and-research/google-labs/introducing-lyria-4/",
        },
      ],
    },
  },
  {
    rank: 4,
    id: "model-hardware-standard",
    date: "2026-12-16",
    headline: "Agents get a better interface to physical devices",
    posterHeadline: "Model Hardware Standard: permission is not the interface",
    status: "Research preview",
    type: "Physical AI interfaces",
    audienceTags: ["Developers", "Robotics"],
    leadImage: {
      kind: "editorial-image",
      src: `${IMG}/04-hardware.webp`,
      width: 1672,
      height: 941,
      alt: "Scientist observing a small robot arm beside a microscope",
      caption: `Scientist monitoring a small robotic arm and microscope. ${CONCEPTUAL}`,
      description: "Model Hardware Standard story — conceptual editorial illustration.",
    },
    whatHappened: [
      "**Anthropic, Arm & HHMI Janelia · Dec 16 · Model Hardware Standard.** The Model Hardware Standard (MHS) is a specification for an AI agent to interact with physical equipment through a common device interface. This week's announcement focuses on Arm's role in extending the research-preview standard to networked device fleets and constrained sensors, rather than introducing MHS for the first time.",
    ],
    whyItMatters:
      "Devices from different manufacturers have different interfaces and safety requirements. Shared conventions could simplify integration, but a universal interface does not mean universal permission. Physical controllers still need to enforce their own constraints.",
    realWorldExample:
      "Anthropic says Universal Robots has used MHS with its collaborative robot arms, subject to each robot's existing safety bounds. Work toward broader support is ongoing; the standard is still in research preview and its open-source release is planned.",
    developerTakeaway: [
      "Separate discovery, identity, authorization, proposed action, execution and evidence. An agent can suggest an action; the device controller decides whether it is admissible. Keep human review for consequential steps and design for failure.",
      "**Build this:** A simulated device inventory with a temperature reader, a toy camera and a mock actuator. Return fake readings, log authorization decisions and prevent unapproved writes. Do not connect it to real lab or industrial devices.",
      "**Mission 4 — Hardware control room:** Examine three mock device requests and decide which should be allowed, sent for review or denied. Get feedback on the safety boundary, not a recipe for operating machinery.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "mhs-authorize",
      caption:
        "Conceptual authorization path: proposed action → policy check → device constraints → mock result. No real device integration.",
    },
    source: {
      heading: "Story 4 — Model Hardware Standard with Arm",
      body: "Primary source: Anthropic's December 16, 2026 announcement. MHS remains in **research preview**; the open-source release is planned, not shipped on that date. Universal Robots usage is **Anthropic-reported** and subject to each robot's safety limits.",
      links: [
        { label: "Primary source", href: "https://www.anthropic.com/news/model-hardware-standard-arm" },
      ],
    },
  },
  {
    rank: 5,
    id: "claude-conjectures",
    date: "2026-12-17",
    headline: "AI can surface scientific ideas; science still needs evidence",
    posterHeadline: "Claude Conjectures: ideas are not experimental proof",
    status: "Catalog published",
    type: "Scientific discovery",
    audienceTags: ["Researchers", "Developers"],
    leadImage: {
      kind: "editorial-image",
      src: `${IMG}/05-conjectures.webp`,
      width: 1536,
      height: 1024,
      alt: "Researcher comparing documents and observations",
      caption: `Researcher inspecting paper evidence and a laptop. ${CONCEPTUAL}`,
      description: "Claude Conjectures story — conceptual editorial illustration.",
    },
    whatHappened: [
      "**Anthropic · Dec 17 · Claude Conjectures.** Anthropic reports that teams of Claude agents explored public biological datasets, producing many candidate findings. Scientists curated several hundred of the more promising candidates into an open catalog and announced support for follow-up research through grants of up to $100 million.",
    ],
    whyItMatters:
      "Finding a compelling candidate can be expensive even before an experiment starts. Tools that help generate and organize hypotheses may increase the number of ideas experts can consider. But finding a pattern in existing data is not equivalent to experimentally establishing its cause.",
    realWorldExample:
      "The catalog itself is a concrete artifact researchers can examine. Its entries are conjectures, and the publisher reports preliminary evidence for only some; the entire catalog has not been verified experimentally.",
    developerTakeaway: [
      "Keep claim, underlying evidence, alternative explanations, expert judgment and validation status separate in your application. Confidence is not a substitute for corroboration. A useful research assistant makes provenance easy to inspect.",
      "**Build this:** An evidence board using fictional, non-biological classroom data. Attach each claim to its observation, independent verification and unresolved questions.",
      "**Mission 5 — Evidence jury:** Sort three fictional claims by the strength of their evidence. The goal is not to collect the most exciting conclusions; it is to make the most defensible ones.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "conjecture-evidence",
      caption:
        "Conceptual evidence ladder for fictional classroom claims: observation, candidate explanation, independently replicated result.",
    },
    source: {
      heading: "Story 5 — Claude Conjectures",
      body: "Primary source: Anthropic's December 17, 2026 announcement. The catalog size, grant ceiling and preliminary lab evidence are **Anthropic-reported**. Entries remain conjectures pending experiment. A December 18 update clarified grant cash versus Claude credits; that follow-up does not change the catalog's conjectural status.",
      links: [{ label: "Primary source", href: "https://www.anthropic.com/conjectures" }],
    },
  },
  {
    rank: 6,
    id: "open-weights",
    date: "2026-12-17",
    additionalDates: ["2026-12-18"],
    headline: "Open weights are not one deployment category",
    posterHeadline: "Open weights: total size is not active compute",
    status: "Public preview / open weights",
    type: "Model deployment",
    audienceTags: ["Developers", "Local AI"],
    leadImage: {
      kind: "editorial-image",
      src: `${IMG}/06-local-ai.webp`,
      width: 1672,
      height: 941,
      alt: "Workstation with a compact computer and laptop",
      caption: `Compact personal computer and laptop in a daylight workspace. ${CONCEPTUAL}`,
      description: "Open-weights story — conceptual editorial illustration.",
    },
    supportingImage: {
      kind: "editorial-image",
      src: `${IMG}/06b-moe-metaphor.webp`,
      width: 1672,
      height: 941,
      alt: "Mechanical selection machine as an artistic metaphor for expert routing",
      caption:
        "Artistic metaphor for mixture-of-experts routing: a selection machine, not a measurement of any model. Conceptual illustration only.",
      description: "Optional MoE metaphor — artistic illustration, not a technical diagram.",
    },
    whatHappened: [
      "The word \"small\" can refer to active computation, total model size or actual memory requirements. Those are different quantities.",
      "**Mistral · Dec 17; Meta · Dec 18 · Model deployment.** Mistral 5 Nano and Flash entered public preview with a hosted API and downloadable multimodal mixture-of-experts weights. Mistral reports 95B total / 6.7B active parameters for Nano and 422B total / 24.1B active for Flash. Meta released Muse Glimmer 1.5, a 30B dense multimodal model with lower-bit checkpoints and a local inference package. The weights have different licenses: Mistral's ecosystem license and Apache 2.0 for Glimmer.",
    ],
    whatHappenedTable: {
      caption: "Publisher specifications. The table is not a performance or speed comparison.",
      columns: ["Model", "Total parameters", "Active parameters", "Release type"],
      rows: [
        ["Muse Glimmer 1.5", "30B", "30B (dense)", "Open weights; Apache 2.0"],
        ["Mistral 5 Nano", "95B", "6.7B", "Public preview; ecosystem license"],
        ["Mistral 5 Flash", "422B", "24.1B", "Public preview; ecosystem license"],
      ],
    },
    whyItMatters:
      "In an MoE model, a fraction of experts may participate in a given computation, but the stored model is still much larger than the active-parameter count. Choosing a model for a laptop by reading only its active parameters can lead to an out-of-memory failure.",
    realWorldExample:
      "**Practical example (illustrative):** A developer who wants a private repository assistant should benchmark a fully local configuration against an available hosted option. If the selected model or context does not fit the machine, reduce the workload or use another supported deployment path.",
    developerTakeaway: [
      "Quantized weights alone do not determine memory consumption. KV cache, visual encoders, workspace and runtime buffers also matter. A dense 30B model has an idealized raw 4-bit weight size of 15 decimal GB, not a guaranteed operational RAM requirement.",
      "**Build this:** A deployment planner that estimates weight storage, asks for available RAM/VRAM and then treats the result as a lower-bound screening check. Confirm actual memory during inference.",
      "**Mission 6 — Model fit:** Use the interactive memory selector. Compare dense and MoE total weights under different bit widths and device budgets; identify cases where loading is impossible even before overhead.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "open-weight-fit",
      caption:
        "Conceptual screening check: total parameters × bits ÷ 8, in decimal GB, as a lower bound — not operational memory.",
    },
    source: {
      heading: "Story 6 — Mistral 5 and Muse Glimmer 1.5",
      body: "Primary sources: Mistral's December 17 public-preview release note and Meta's December 18 Glimmer 1.5 post. Parameter counts and licenses are **publisher specifications**. Meta also reports memory figures under stated quantization settings; those measurements are not a guarantee for every GPU or context length.",
      links: [
        { label: "Meta announcement", href: "https://research.meta.ai/blog/muse-glimmer-1-5" },
        {
          label: "Mistral public preview",
          href: "https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview",
        },
      ],
    },
  },
  {
    rank: 7,
    id: "helium-claude-56",
    date: "2026-12-18",
    additionalDates: ["2026-12-21"],
    headline: "Faster AI should be judged by useful work, not just tokens",
    posterHeadline: "Helium and Claude 5.6: cost per successful task",
    status: "Rolling out / launched",
    type: "Efficient workflows",
    audienceTags: ["Developers", "Agents"],
    leadImage: {
      kind: "editorial-image",
      src: `${IMG}/07-helium.webp`,
      width: 1672,
      height: 941,
      alt: "Team organizing multiple concurrent work projects",
      caption: `Organized workstations and a team coordinating several projects. ${CONCEPTUAL}`,
      description: "Efficiency story — conceptual editorial illustration.",
    },
    whatHappened: [
      "**Google DeepMind · Dec 18 · Gemini Helium; Anthropic · Dec 21 · Claude Opus 5.6 and Sonnet 5.6.** Google released Gemini Helium, designed for throughput-sensitive, multi-step workflows. Google reports reduced generated token use relative to Hydrogen in its specified evaluation settings and lower estimated costs in its internal coding tests. Developer access is rolling out through the Gemini API and AI Studio, among other surfaces.",
      "Anthropic also announced Opus 5.6 and Sonnet 5.6 on December 21, reporting advances in coding, analysis and visual work without raising their previous per-token prices. Opus targets harder work; Sonnet is positioned for routine work at scale. Anthropic added safeguards for sensitive requests. Notably, it reports around 10% higher default Claude Code task cost for Sonnet 5.6 than its predecessor due to greater tool context, illustrating why unchanged token pricing does not imply unchanged task cost.",
    ],
    whyItMatters:
      "Agent workflows can make many calls. A model that uses fewer output tokens could reduce generation cost and latency, but not if it needs enough extra retries to erase the savings. Shorter reasoning is useful only if completed work remains correct.",
    realWorldExample: [
      "**Reported demonstration:** In Anthropic's own ten-minute browser-based virtual computer challenge, Opus 5.6 succeeded in three of five runs, with slow execution; Opus 5.5 did not finish within the limit. This is a small vendor run, not an independent benchmark.",
      "**Practical example (illustrative):** A documentation team uses a model to build summaries of standard reference documents. The team records word count, citations, verification failures and actual completion time rather than selecting the fastest initial output.",
    ],
    developerTakeaway: [
      "Define an evaluation unit such as a correctly resolved ticket or a passing code change. Track cost per successful task, including failed attempts. Both vendors' task-quality and efficiency observations need validation on your own workloads. Use a stronger model only when a fixed acceptance check justifies the extra work.",
      "**Build this:** A benchmark sheet for 10 repeatable tasks with completion, retries, cost and time. Keep the prompts and success checks fixed.",
      "**Mission 7 — Efficiency verdict:** Two fictional assistants finish a batch of tasks with different costs and success counts. Decide which delivers lower cost per successful task, then test a changed scenario.",
    ],
    visual: {
      kind: "coded-diagram",
      diagram: "cost-per-success",
      caption:
        "Conceptual metric: fictional batch cost ÷ verified successful tasks. Not a provider price or a measured model result.",
    },
    source: {
      heading: "Story 7 — Gemini Helium and Claude Opus/Sonnet 5.6",
      body: "Primary sources: Google's December 18 Helium announcement and Anthropic's December 21 Opus 5.6 / Sonnet 5.6 announcement. Token reductions, cost estimates, the 10% Claude Code observation and the ten-minute virtual-computer run are **vendor-reported** and scoped to those settings. Unchanged per-token prices do not imply unchanged task cost.",
      links: [
        {
          label: "Google announcement",
          href: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/",
        },
        {
          label: "Anthropic announcement",
          href: "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6",
        },
      ],
    },
  },
];

export const issueDecember22_2026: SskAiIssue = {
  slug: "ai-technology-updates-december-15-21-2026",
  edition: {
    kind: "weekly",
    number: 19,
    volume: 1,
    periodStart: "2026-12-15",
    periodEnd: "2026-12-21",
    periodLabel: "December 15–21, 2026",
  },
  datePublished: "2026-12-22",
  dateLabel: "December 22, 2026",
  cardTitle: "SSK AI: AI in Motion",
  title: "AI Technology Updates: December 15–21, 2026 — AI in Motion",
  heading: "AI in Motion: When AI Stops Waiting for the Next Prompt",
  seoTitle: "AI in Motion: 7 AI Stories | SSK AI Hub Week 3",
  seoDescription:
    "December 15–21, 2026: frontier AI partnerships, real-time audiovisual assistants, editable music, physical AI, science, open weights and efficient workflows — plus seven interactive missions.",
  schemaType: "NewsArticle",
  tocHeading: "Table of contents",
  theme: "AI in Motion — See. Create. Act. Discover.",
  hero: {
    kind: "editorial-image",
    src: `${IMG}/00-december-week3-cover.webp`,
    width: 1600,
    height: 900,
    alt: COVER_ALT,
    caption: "Week 3: AI in Motion. Original conceptual artwork with the SSK AI Hub logo.",
    description:
      "Original SSK AI Hub editorial cover for the December 15–21, 2026 edition — conceptual artwork, not official product images.",
  },
  socialImage: {
    src: `${IMG}/09-december-week3-social-1200x630.webp`,
    width: 1200,
    height: 630,
    alt: COVER_ALT,
  },
  storyLabels: {
    happened: "What changed technically",
    matters: "Why it matters",
    example: "Real-world example",
    takeaway: "Developer takeaway",
  },
  readingListLabels: { title: "The week at a glance", detail: "The question for builders" },
  opening: [
    "The biggest story this week is not a race for one benchmark. AI systems are starting to participate in the flow of work: they can respond while you speak, help you revise a single musical layer, work within physical-device interfaces and surface possible scientific discoveries. Meanwhile, the infrastructure behind those experiences is getting more varied, from local models to specialized high-volume services and selected frontier research partnerships.",
    "This edition is a decision-driven tour. Instead of memorizing model names, imagine seven missions. For each one, ask: **What changed, what can I actually do with it, and what evidence would convince me it works?**",
    "**Start the Mission Lab:** Try the interactive experiences in this issue. They are educational simulations, not live calls to the named models.",
  ],
  relatedReading: [
    "Jump to the ",
    { href: "#mission-lab", label: "SSK AI Mission Lab" },
    ", catch up on the ",
    { href: "/ssk-ai/tech-news/ai-technology-updates-december-8-14-2026", label: "December 8–14 briefing" },
    ", or browse every edition on the ",
    { href: "/ssk-ai/tech-news", label: "SSK AI Tech News" },
    " desk.",
  ],
  missionLab: {
    id: "mission-lab",
    eyebrow: "Interactive edition",
    heading: "SSK AI Mission Lab",
    intro:
      "Move through seven technology missions. Listen, compare, inspect and make decisions — then take your learning record with you.",
    note: "Educational simulations. No live AI calls, real equipment control, or vendor benchmark claims. Progress stays in this page session.",
  },
  readingList: [
    {
      storyId: "openai-voyager",
      development: "OpenAI Voyager",
      announced: "December 21",
      question: "What can you evaluate without assuming public API access?",
    },
    {
      storyId: "live-duplex",
      development: "Gemini Live Duplex 1, GPT-Live-1.2 and Voxtral 3.1",
      announced: "December 16, 18 and 21",
      question: "Can the assistant take in a correction while it is speaking?",
    },
    {
      storyId: "lyria-4",
      development: "Lyria 4",
      announced: "December 15",
      question: "Can one musical layer change without rewriting the rest?",
    },
    {
      storyId: "model-hardware-standard",
      development: "Model Hardware Standard with Arm",
      announced: "December 16",
      question: "Who decides whether a proposed device action is allowed?",
    },
    {
      storyId: "claude-conjectures",
      development: "Claude Conjectures",
      announced: "December 17",
      question: "Is a candidate finding an observation, a conjecture, or a replicated result?",
    },
    {
      storyId: "open-weights",
      development: "Mistral 5 Nano/Flash and Muse Glimmer 1.5",
      announced: "December 17 and 18",
      question: "Does the laptop need to hold active parameters or total weights?",
    },
    {
      storyId: "helium-claude-56",
      development: "Gemini Helium and Claude Opus/Sonnet 5.6",
      announced: "December 18 and 21",
      question: "What is the cost per successful task, including failures?",
    },
  ],
  stories,
  biggerPicture: {
    heading: "The week's pattern",
    lede: "Seven themes, covering eleven announcements, point to a shift from answer production to controlled execution.",
    sections: [
      {
        title: "Live work needs changing context",
        body: "Live assistants need awareness of changing contexts; creative tools need precise revisions; hardware needs safe boundaries.",
      },
      {
        title: "Evidence and constraints still decide",
        body: "Scientific tools need evidence; deployment needs realistic constraints; and frontier access needs careful evaluation.",
      },
    ],
    watchNext:
      "The following is an editorial concept, not an architecture shared by the named products: **Observe → Plan → Act within constraints → Check evidence → Revise or escalate**.",
  },
  closingSections: [
    {
      id: "mission-lab-close",
      eyebrow: "Mission Lab",
      heading: "Earn a completed mission record",
      body: [
        "Open the SSK AI Mission Lab on this page. Explore the conversation simulation, mix a synthetic track, review mock device requests, classify evidence, estimate model weight storage and decide which fictional workflow costs less. Complete the missions to earn a seven-mission report you can download.",
        "The Mission Lab needs no account, AI API call, or external hardware. It does not track you or store your inputs. All demo timing, audio and costs are educational examples.",
      ],
    },
    {
      id: "weekend-challenge",
      eyebrow: "Build this weekend",
      heading: "The reproducible AI challenge",
      body: [
        "Choose one small, repeatable task you can verify. For example, summarize five public short articles and check each summary against its source, or write five small Python functions with tests.",
        "1. Freeze the success criteria before using any assistant. 2. Run two accessible workflows on the same tasks. 3. Count completed, failed and corrected outputs — not only time. 4. Compare total time and cost per correct result. 5. Share one failure and one useful improvement. If neither workflow works reliably, report that too.",
      ],
    },
    {
      id: "reader-discussion",
      eyebrow: "Discussion",
      heading: "Which capability would you actually use next week?",
      body: [
        "Which capability would you actually use next week — real-time guidance, music co-production, local AI, scientific discovery, or a more reliable agent? Tell us what you would test first.",
      ],
      options: [
        { label: "A", text: "Real-time guidance" },
        { label: "B", text: "Music co-production" },
        { label: "C", text: "Local AI" },
        { label: "D", text: "Scientific discovery" },
        { label: "E", text: "A more reliable agent" },
      ],
      after: ["This is a prompt for comments, not a voting form."],
      diagram: {
        id: "motion-control-loop",
        caption:
          "Editorial concept, not a shared vendor architecture: Observe → Plan → Act within constraints → Check evidence → Revise or escalate.",
      },
    },
    {
      id: "keep-exploring",
      eyebrow: "Keep exploring",
      heading: "More from SSK AI Hub",
      body: [
        "[Explore SSK AI Hub Tech News](https://ravindrassk.com/ssk-ai/tech-news), read the [Monthly Reviews](https://ravindrassk.com/ssk-ai/monthly), or [subscribe on LinkedIn](https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7499897597944410112).",
      ],
    },
  ],
  poster: {
    brand: "SSK AI",
    title: "AI in Motion",
    dateLabel: "December 15–21, 2026",
    headlines: stories.map((story) => story.posterHeadline),
    theme: "7 themes • 11 announcements • 7 missions",
  },
  linkedInPost:
    "AI news should be something you can explore, not just scroll past. This week at SSK AI Hub, eleven announcements become seven interactive missions. The theme: AI in Motion — See. Create. Act. Discover.",
  generalSourceNote:
    "Coverage: December 15–21, 2026; dates are announcement or release dates. Research snapshot: December 21 evening Central Time. December 21 had not closed when this draft was prepared, so a final date-boundary check is still required before publication. Every story links its primary source. Figures and capabilities are as reported by the named organisations; no benchmarks were rerun and none are claimed. Alternates that overlapped a selected theme, or that were not primary-verified, are excluded. Reported examples and illustrative applications are labelled separately. Mission Lab timings, audio and costs are educational examples. The Mission Lab itself does not call the network or store your inputs. Artwork is original conceptual illustration; diagrams are conceptual workflows, not vendor architecture.",
};
