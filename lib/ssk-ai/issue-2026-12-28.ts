import type { EditorialImageVisual, SskAiIssue, SskAiStory } from "./types";

/**
 * Editorial source: the SSK AI Hub December 2026 Week 4 FINAL Revised package
 * (01-research-fact-pack.md, 02-publication.md, 03-visual-interactive-manifest.md,
 * 04-cursor-deployment-handoff.md, control-desk.html). Weekly No. 20.
 *
 * Coverage is an early snapshot: December 22–28, 2026, through 4:06 PM Central on
 * December 28. Week 4 runs to December 31, and the days after the 28th are not covered.
 *
 * Mapping notes:
 * - Story copy follows 02-publication.md. Every application is illustrative and says so.
 * - Added after checking the primary pages on December 28: the weight formats behind
 *   Zyphra's comparison (story 1), the missing approval behind the EIM-1 session (story 8)
 *   and the region Model Studio lists its entries under (story 10 and two briefs).
 * - The math manuscripts are claims. No headline, caption or description calls them proved.
 * - The package's "related" developments are briefs, so each keeps its own date and sources.
 * - Images keep the package's file names. Its manifest pairs them with stories by subject,
 *   not by number. The cover and share card are Ravi's own replacement (2400×1260), used
 *   whole; it takes the place of the package's 00-cover and 08-linkedin-cover.
 */

const IMG = "/ssk-ai/2026-12-28";

const COVER_ALT =
  "SSK AI Hub Weekly Briefing, Issue 20, December 2026 Week 4: AI That Adapts. Faster systems. Smarter worlds. Accountable agents. 22–28 December, 10 technology stories. Beside the text, a blue path winds past server racks, a half-wireframe room, a glass vault, open math books, a sound studio and a small landscape. Conceptual artwork.";

const CONCEPTUAL = "Conceptual AI-generated artwork, not a product screenshot or a measured result.";

const photo = (file: string, alt: string, caption: string): EditorialImageVisual => ({
  kind: "editorial-image",
  src: `${IMG}/${file}.webp`,
  width: 1672,
  height: 941,
  alt,
  caption: `${caption} ${CONCEPTUAL}`,
  description: `${caption} Conceptual editorial illustration.`,
});

const stories: SskAiStory[] = [
  {
    rank: 1,
    id: "zyphra-glm-serving",
    date: "2026-12-28",
    headline: "Faster AI without a new model: Zyphra's GLM-5.3 serving engine",
    posterHeadline: "Zyphra: tune the serving, keep the model",
    status: "Vendor-run research",
    type: "Inference infrastructure",
    audienceTags: ["Developers", "Infrastructure"],
    leadImage: photo(
      "09-gpu",
      "Two miniature server racks with different cable arrangements representing inference optimization",
      "Two server rooms, one with tangled cables and one with tidy ones.",
    ),
    whatHappened: [
      "**Zyphra · December 28 · Infrastructure research.** The cost of an AI coding agent depends on how the model is served as well as on the model. Zyphra reports an optimized serving stack for existing GLM-5.3 weights on AMD MI300X GPUs. Its configurations tune node layouts, expert-weight representation, sparse attention, cache capacity and speculative decoding.",
      "On the AgentX coding workload, its fastest configuration at eight concurrent sessions reached about 3× the p90 per-user generation speed of stock SGLang 1.0.0, and about one sixth of its p90 time to first token. The two setups did not use the same weight format: stock ran the official 8-bit weights, and the fastest configuration stored the routed experts in a 4-bit format. This is a vendor-run comparison on specific hardware and traffic, not a gain in model intelligence.",
    ],
    beforeChangeResult: {
      before: "Stock inference settings",
      change: "Latency and throughput tuned for one workload",
      result: "Faster serving, as reported by the vendor",
    },
    lab: {
      kind: "comparison-bars",
      id: "lab-serving-performance",
      eyebrow: "Performance lab",
      heading: "Speed and waiting are two different numbers",
      intro: "Same workload, same eight-GPU AMD MI300X node, eight concurrent sessions. Stock SGLang 1.0.0 is set to 1×.",
      note: "Source: Zyphra, December 28, 2026. Indexed and rounded vendor figures, not seconds and not an accuracy score. The optimized setup also used 4-bit expert weights, where stock used 8-bit.",
      modes: [
        {
          label: "Generation speed",
          caption: "Higher is faster. Indexed p90 per-user generation speed.",
          max: 3,
          rows: [
            { label: "Stock", value: 1, display: "1×", condition: "SGLang 1.0.0, 8-bit weights" },
            { label: "Optimized", value: 3, display: "~3×", condition: "Zyphra's fastest setup, 4-bit experts" },
          ],
        },
        {
          label: "First-token wait",
          caption: "Lower is faster. Indexed p90 time to first token.",
          max: 1,
          rows: [
            { label: "Stock", value: 1, display: "1×", condition: "SGLang 1.0.0, 8-bit weights" },
            { label: "Optimized", value: 1 / 6, display: "~0.17×", condition: "Zyphra's fastest setup, 4-bit experts" },
          ],
        },
      ],
    },
    whyItMatters:
      "A coding assistant may spend much of its time waiting for tokens or reprocessing context. Serving changes may improve responsiveness while the core model stays the same. The fair comparison is equivalent accepted work under the same traffic, quality and hardware assumptions, not a peak tokens-per-second chart on its own.",
    realWorldExample:
      "A team serving internal coding assistants groups similar requests and tracks both time to first token and generation speed under eight concurrent sessions. If quality or completion rates change, the team investigates instead of calling the optimization a win.",
    developerTakeaway: [
      "Pin the model, weight precision, hardware, serving versions and workload. Measure p50 and p90 first-token latency, per-user throughput, cache pressure and success, and report concurrency explicitly. Validate the output quality of quantized weights before production.",
      "**Build this:** A reproducible inference benchmark dashboard that separates latency from throughput and adds a cost-per-accepted-task metric.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-serving",
      eyebrow: "Decision check",
      heading: "New model or new engine?",
      question: "What changed in this announcement?",
      options: [
        { label: "How an existing model is served", correct: true, feedback: "The optimization is infrastructure. The model is still GLM-5.3." },
        { label: "A brand new GLM model", correct: false, feedback: "No new model was trained. Zyphra changed how GLM-5.3 runs." },
        { label: "All GPU prices", correct: false, feedback: "Nothing here changes what a GPU costs. It changes how much work one node does." },
      ],
    },
    source: {
      heading: "Story 1: Zyphra's GLM-5.3 serving engine",
      body: "Primary source: Zyphra's December 28 research post. Speed and latency are **vendor-reported** for one eight-GPU MI300X node running AgentX at eight concurrent sessions, against stock SGLang 1.0.0. Stock used FP8 weights; the fastest configuration used AMD's MXFP4 checkpoint. No independent reproduction is claimed.",
      links: [
        { label: "Zyphra: optimizing GLM-5.3 on MI300X", href: "https://www.zyphra.com/our-work/glm-5.3-on-amd-mi300x" },
        { label: "Zyphra research ledger", href: "https://zyphra.com/our-work" },
      ],
    },
  },
  {
    rank: 2,
    id: "nvidia-dory-2",
    date: "2026-12-22",
    headline: "One model, several compute budgets: NVIDIA Dory2.0 4B",
    posterHeadline: "Dory2.0: loop the same weights, spend more compute",
    status: "Open weights",
    type: "Reasoning and inference",
    audienceTags: ["Developers", "Researchers"],
    leadImage: photo("01-dory", "Cobalt processing modules in a looped assembly", "A looped conveyor passing the same station again and again."),
    whatHappened: [
      "**NVIDIA · December 22 · Open weights.** Most fixed-depth networks run the same stack once for every generated token. Dory2.0 reuses a shared block of layers one to four times, so a request can choose its computation depth without a different checkpoint being stored.",
      "The architecture combines gated delta product layers with attention, and trains the repeated computation to adapt to the loop setting. The 4B model supports up to 256K tokens and is geared toward English and code.",
    ],
    beforeChangeResult: {
      before: "Fixed depth for every token",
      change: "A shared block repeats one to four times",
      result: "Computation per token becomes a setting",
    },
    visual: {
      kind: "coded-diagram",
      diagram: "loop-depth",
      caption: "Conceptual path of one token through Dory2.0. Layer counts are NVIDIA's.",
    },
    lab: {
      kind: "comparison-bars",
      id: "lab-dory-loops",
      eyebrow: "Reported result",
      heading: "One loop against four",
      note: "Source: NVIDIA, December 22, 2026. Vendor-evaluated scores. NVIDIA's page gives no SWE-bench Verified score for two or three loops, so none is shown.",
      modes: [
        {
          label: "SWE-bench Verified",
          caption: "SWE-bench Verified on a scale of 0 to 100. Higher is better.",
          max: 100,
          rows: [
            { label: "One loop", value: 47.1, display: "47.1" },
            { label: "Four loops", value: 65.5, display: "65.5" },
          ],
        },
      ],
    },
    whyItMatters:
      "More reasoning need not always mean a bigger model. Loops give application teams another control beside token budgets, retrieval and model routing. NVIDIA reports SWE-bench Verified scores of 47.1 at one loop and 65.5 at four. That comparison is vendor-evaluated, not independent evidence of better performance on every task. More loops can increase the computation per token, so measure total latency and output length together.",
    realWorldExample:
      "A helpdesk uses a low loop setting for routine formatting and a higher one for difficult diagnostic queries. It checks whether the extra computation improves accepted answers.",
    developerTakeaway: [
      "Test the same fixed task set at each loop count. Record success, elapsed time, token output, memory and cost per verified success. Do not assume a higher loop count is always worthwhile. Read the OpenMDW license before use.",
      "**Build this:** A local reasoning-budget tuner that chooses a preset before inference and compares verified outcomes.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-loops",
      eyebrow: "Decision check",
      heading: "What does a loop add?",
      question: "Which of these changes when you increase the loops?",
      options: [
        { label: "Stored parameter count", correct: false, feedback: "The weights are shared, so the checkpoint stays the same size." },
        { label: "Shared-block computation per token", correct: true, feedback: "The same weights are reused, so each token costs more computation and no more storage." },
        { label: "The training dataset", correct: false, feedback: "Loops are chosen at inference time. Training is already finished." },
      ],
    },
    source: {
      heading: "Story 2: NVIDIA Dory2.0 4B",
      body: "Primary sources: NVIDIA's December 22 research page and the model card. Benchmark scores are **NVIDIA-reported**. The weights are released under the OpenMDW license, which is neither Apache nor MIT.",
      links: [
        { label: "NVIDIA research", href: "https://research.nvidia.com/labs/nemotron/dory2.0/" },
        { label: "Model card", href: "https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16" },
      ],
    },
  },
  {
    rank: 3,
    id: "tencent-hy-4-1-flash",
    date: "2026-12-24",
    headline: "Office agents need useful actions, not just fluent answers: Tencent Hy4.1 flash",
    posterHeadline: "Hy4.1 flash: check the action, not the answer",
    status: "Open weights, custom license",
    type: "Agentic workflows",
    audienceTags: ["Developers", "Agents"],
    leadImage: photo("02-hy", "Office documents and interface components on a desk", "A small robotic arm placing a chart into a document."),
    whatHappened: [
      "**Tencent · December 24 · Open weights.** The updated Flash model is a sparse mixture of experts with about 12B active parameters out of 220B in total. It accepts text and image inputs, with a context window of up to one million tokens. The release expands post-training for office work, frontend generation and computer interaction.",
      "Tencent reports 74.9% on OSWorld 2.1, up 6.8 percentage points from Hy4 flash in its own comparison. A related checkpoint, Z.ai's GLM-5.4, is dated December 23 and has its own brief below.",
    ],
    beforeChangeResult: {
      before: "A general multimodal assistant",
      change: "Training aimed at office workflows",
      result: "A higher reported computer-task score",
    },
    visual: {
      kind: "coded-diagram",
      diagram: "office-agent-gate",
      caption: "Conceptual approval path for an office agent. Not Tencent's implementation.",
    },
    whyItMatters:
      "An enterprise assistant must handle a screen, interpret a document, select an action and verify that the action worked. A benchmark score is an indication, not permission to let an agent modify production systems on its own. A 220B checkpoint is still a large infrastructure commitment, even if only some experts activate for each token.",
    realWorldExample:
      "An operations assistant extracts a purchase order into draft fields, then asks the employee to confirm the vendor and the amount before submission.",
    developerTakeaway: [
      "Test grounded screen actions, irreversible operations, recovery from unexpected screens and permission boundaries. Review the custom Tencent Hy License and your available hardware before choosing the weights.",
      "**Build this:** A human-reviewed document-to-form workflow with read-only previews and action logs.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-office-agent",
      eyebrow: "Decision check",
      heading: "The score went up. Now what?",
      question: "A task benchmark improves. What should a production team do next?",
      options: [
        { label: "Remove the approval gates", correct: false, feedback: "A benchmark says nothing about your permissions or your irreversible steps." },
        { label: "Assume all tasks are solved", correct: false, feedback: "At 74.9%, about one benchmark task in four still failed." },
        { label: "Verify the workflow on its own tasks and failure modes", correct: true, feedback: "Benchmark evidence is limited to the conditions it was measured in." },
      ],
    },
    source: {
      heading: "Story 3: Tencent Hy4.1 flash",
      body: "Primary sources: Tencent's December 24 release, the model card and the repository. The OSWorld 2.1 score and its gain are **Tencent-reported**. Weights, including an INT4 version, are under the custom Tencent Hy License.",
      links: [
        { label: "Tencent release", href: "https://developer.cloud.tencent.com/article/2820650?policyId=1004" },
        { label: "Model card", href: "https://huggingface.co/tencent/Hy4.1-flash" },
        { label: "Repository", href: "https://github.com/Tencent-Hunyuan/Hy4.1-flash" },
      ],
    },
  },
  {
    rank: 4,
    id: "ling-3-3-flash",
    date: "2026-12-24",
    additionalDates: ["2026-12-25", "2026-12-26"],
    headline: "Sparse experts meet multimodal long context: inclusionAI Ling-3.3-flash",
    posterHeadline: "Ling-3.3-flash: 25B active, 560B to store",
    status: "Open weights",
    type: "Multimodal deployment",
    audienceTags: ["Developers", "Researchers"],
    leadImage: photo(
      "03-ling",
      "Modular server cabinet with selected blue compartments and media inputs",
      "A cabinet of modules where only a few light up for each input.",
    ),
    whatHappened: [
      "**inclusionAI, Ant Group · December 24–26 · Open weights.** The repository and its first deployment updates document a native multimodal mixture-of-experts model: 560B total parameters, 25B active per token, with text, images and video in a one-million-token context window. The model card lists an MIT license.",
      "Public repository activity is dated December 24–25, and the exact launch hour is not asserted here. Ant Group distributed its press announcement on December 26. That is the same release, not a second model. DeepSeek's image search, a retrieval tool from the same week, has its own brief below.",
    ],
    beforeChangeResult: {
      before: "One general path for mixed media",
      change: "Sparse expert routing with long input",
      result: "Large documents, images and video in one interface",
    },
    visual: {
      kind: "coded-diagram",
      diagram: "evidence-workflow",
      caption: "Conceptual comparison: generating an answer and retrieving an image are different jobs, and both end with a person checking.",
    },
    whyItMatters:
      "A team can consider reviewing documents, visual evidence and video in the same model interface. But long context is a capacity, not proof that every detail will be recalled correctly. Sparse activation reduces computation compared with activating every expert. It does not remove the unused weights from storage, or their memory cost. The published full-context server configurations need several data-center GPUs.",
    realWorldExample:
      "A factory analyst combines inspection photos and short maintenance videos with an equipment manual to create a draft issue summary. The analyst verifies the relevant frames and the cited manual passages.",
    developerTakeaway: [
      "Run retrieval and needle-in-a-haystack tests, compare full-context and retrieval pipelines, and measure memory, time to first token and cost per request.",
      "**Build this:** A multimodal evidence notebook with timestamped references and a review queue.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-active-parameters",
      eyebrow: "Decision check",
      heading: "What does 25B active mean?",
      question: "Ling-3.3-flash lists 25B active parameters. What does that tell you?",
      options: [
        { label: "About 25B take part per token, and storage still holds the larger checkpoint", correct: true, feedback: "Active parameters describe computation. The full 560B still has to be stored." },
        { label: "The full model is only 25B", correct: false, feedback: "The full checkpoint is 560B. Only the share used for each token is 25B." },
        { label: "It runs on any laptop", correct: false, feedback: "The published full-context setups use several data-center GPUs." },
      ],
    },
    source: {
      heading: "Story 4: inclusionAI Ling-3.3-flash",
      body: "Primary sources: the model card and its dated commit history. Ant Group's December 26 press announcement, distributed by Business Wire, describes the same release. Parameter counts, context length and reference hardware are **publisher specifications**.",
      links: [
        { label: "Model card", href: "https://huggingface.co/inclusionAI/Ling-3.3-flash" },
        { label: "Dated publication history", href: "https://huggingface.co/inclusionAI/Ling-3.3-flash/commits/main" },
        {
          label: "Ant Group announcement via Business Wire",
          href: "https://www.fidelity.com/news/article/technology/202612260200BIZWIRE_USPR_____20261225_BW944009",
        },
      ],
    },
  },
  {
    rank: 5,
    id: "memor-spatial-memory",
    date: "2026-12-23",
    headline: "One visual memory, many spatial tasks: Memor",
    posterHeadline: "Memor: one scene memory, five kinds of reader",
    status: "Research preprint",
    type: "Spatial intelligence research",
    audienceTags: ["Researchers", "Robotics"],
    leadImage: photo("10-memor", "Miniature room transitioning to a wireframe spatial representation", "A model room, half furnished and half wireframe, ringed by cameras."),
    whatHappened: [
      "**Memor authors · December 23 · Preprint.** Memor asks whether images can be encoded into a common scene representation that several tasks then query. Its pretraining uses camera pose and geometry. Different decoders read the shared representation for reconstruction, 4D tracking, 3D language grounding, navigation and new viewpoints.",
      "The paper reports a 6B variant, memory built offline or as views arrive, and promising reconstruction comparisons against specialized methods. These are the authors' results in a preprint, not a confirmed production release. The abstract says the team plans to release the model, benchmarks and training recipe.",
    ],
    beforeChangeResult: {
      before: "A separate visual representation for each task",
      change: "One reusable scene memory that tasks query",
      result: "Spatial features shared across tasks",
    },
    visual: {
      kind: "coded-diagram",
      diagram: "scene-memory",
      caption: "Conceptual view of the idea in the paper. No real inference and no measured values.",
    },
    lab: {
      kind: "shared-memory",
      id: "lab-spatial-memory",
      eyebrow: "Spatial-memory explorer",
      heading: "Same memory, different question",
      prompt: "Choose a task to see what its decoder reads from the memory.",
      note: "A conceptual explainer. No model runs here.",
      shared: [
        { label: "Input", value: "Several camera views" },
        { label: "Memory", value: "One, shared by every task" },
      ],
      tasks: [
        { label: "Reconstruction", detail: "Estimate a scene's geometry from multiple views." },
        { label: "Tracking", detail: "Associate objects or points over time." },
        { label: "Grounding", detail: "Connect a language reference to a scene region." },
        { label: "Navigation", detail: "Use spatial cues to assist path planning; validate externally." },
        { label: "Novel views", detail: "Synthesize a view from another camera pose." },
      ],
    },
    whyItMatters:
      "A robot or visual assistant needs to relate observations from changing viewpoints. Shared geometric representations could reduce duplicated perception work. Reliability in uncontrolled lighting, occlusion, new environments and long sequences still needs evidence.",
    realWorldExample:
      "A facilities team collects photos of a room from different angles and builds a spatial index for finding equipment and planning inspection routes. A person validates the geometry before any map is used for navigation.",
    developerTakeaway: [
      "Evaluate pose and depth error, drift over longer sequences, occlusions, held-out scenes and success on each task. Keep safety-critical navigation independent of unverified reconstructions.",
      "**Build this:** A simple multi-view scene notebook with manually tagged objects and a camera-view diagram. Move to real model inference only once access and license are confirmed.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-scene-memory",
      eyebrow: "Decision check",
      heading: "Find the research idea",
      question: "What is the central research idea?",
      options: [
        { label: "A new text-only chatbot", correct: false, feedback: "Memor works from images and camera geometry." },
        { label: "One scene memory queried by different task decoders", correct: true, feedback: "The memory is shared, and each decoder asks it a different question." },
        { label: "An already certified robot", correct: false, feedback: "This is a preprint. Nothing in it is certified for use on a robot." },
      ],
    },
    source: {
      heading: "Story 5: Memor",
      body: "Primary source: the Memor preprint, submitted to arXiv on December 23. Results are **author-reported** and have not been peer reviewed. The release of the model, benchmarks and training recipe is planned.",
      links: [{ label: "arXiv:2612.38632", href: "https://arxiv.org/abs/2612.38632" }],
    },
  },
  {
    rank: 6,
    id: "gemini-cryptanalysis-safeguards",
    date: "2026-12-27",
    headline: "When advanced AI meets cryptography: Google's Gemini safeguards",
    posterHeadline: "Gemini safeguards: defensive work stays in, attacks stay out",
    status: "Rolling out",
    type: "Safety update",
    audienceTags: ["Developers", "Security"],
    leadImage: photo("11-gemini", "Transparent vault enclosing a blue computational core beside service access", "A clear vault with a separate, smaller service door."),
    whatHappened: [
      "**Google DeepMind · December 27 · Rolling safety update.** Google DeepMind announced dedicated safeguards for its Gemini Carbon and Neon models, meant to reduce assistance that could undermine widely used cryptographic schemes. It also said it will update its prohibited-use policy to state this explicitly.",
      "The announcement keeps legitimate defensive work in scope, such as moving software to post-quantum cryptography or making better use of cryptographic libraries. A rollout is not evidence that every attack is prevented, and Google says some harmless requests may be refused.",
    ],
    beforeChangeResult: {
      before: "General model security policies",
      change: "Safeguards dedicated to cryptanalysis",
      result: "Clearer limits for sensitive and defensive work",
    },
    visual: {
      kind: "coded-diagram",
      diagram: "defensive-scope",
      caption: "Conceptual policy path. The rollout has started; it is not a claim of perfect security.",
    },
    whyItMatters:
      "Cryptographic systems protect sensitive communications, financial systems and software integrity. As AI capabilities expand, developers need to tell authorized security work apart from harmful requests. A model's refusals are no substitute for your own security controls.",
    realWorldExample:
      "A software team inventories its cryptographic dependencies and asks an assistant to summarize official migration guidance. A qualified security reviewer approves the actual configuration changes.",
    developerTakeaway: [
      "Apply least privilege, access controls and a documented defensive scope. Test that benign security questions get help and that inappropriate ones are refused, and check recommendations against official standards. Do not test targets you are not authorized to test.",
      "**Build this:** A read-only inventory for a cryptography migration that lists dependencies, owners and review status, without performing attacks or changing keys.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-defensive-use",
      eyebrow: "Decision check",
      heading: "Which project is defensive?",
      question: "Which project fits the defensive use case?",
      options: [
        { label: "Breaking a third party's encryption", correct: false, feedback: "That is the use these safeguards are meant to stop." },
        { label: "Removing all security checks", correct: false, feedback: "That weakens your own system and defends nothing." },
        { label: "Reviewing an authorized dependency inventory for migration", correct: true, feedback: "Authorized migration work is a legitimate defensive activity." },
      ],
    },
    source: {
      heading: "Story 6: Gemini cryptanalysis safeguards",
      body: "Primary source: Google DeepMind's December 27 post. The rollout has **started** on Carbon and Neon, and the policy change is described as upcoming.",
      links: [
        {
          label: "Google DeepMind: dedicated cryptanalysis safeguards for Gemini",
          href: "https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini/",
        },
      ],
    },
  },
  {
    rank: 7,
    id: "openai-math-manuscripts",
    date: "2026-12-25",
    headline: "AI-generated mathematics needs a proof review: OpenAI's December 25 manuscripts",
    posterHeadline: "OpenAI math: published claims, not verified proofs",
    status: "Unverified research claims",
    type: "AI-assisted mathematics research",
    audienceTags: ["Researchers", "Students"],
    leadImage: photo("12-math", "Mathematical research workspace with sculpted curves and magnifier", "A stack of manuscript pages under a magnifying glass."),
    whatHappened: [
      "**OpenAI · December 25 · Research manuscripts.** OpenAI's public math repository added eight manuscripts claiming results about the Birch and Swinnerton-Dyer conjecture for abelian varieties over number fields. The repository describes a claim about the leading coefficient of an L-function and the arithmetic quantities it should equal, and a second claim about rank.",
      "These are extraordinary research claims. They are not established mathematics because a model produced a manuscript. The repository keeps a history of updates and withdrawn papers, so the version and the proof status matter. We have verified that the claim exists and how it is dated, not that it is valid, and we cannot declare a Millennium Prize problem solved.",
    ],
    beforeChangeResult: {
      before: "A model proposes an argument",
      change: "A dated manuscript is published for scrutiny",
      result: "Verification is still separate, independent work",
    },
    visual: {
      kind: "coded-diagram",
      diagram: "proof-review",
      caption: "Conceptual review path. These manuscripts are at the start of it: published, not independently verified here.",
    },
    whyItMatters:
      "AI may help researchers generate candidate proofs or explore lemmas. The value depends on checking definitions, assumptions, inference steps, and whether any formal artifact matches the exact theorem claimed. A fluent proof can still contain a subtle gap.",
    realWorldExample:
      "A mathematics research group uses an assistant to propose intermediate lemmas, pins manuscript revisions, and assigns human reviewers to check dependencies before citing a result.",
    developerTakeaway: [
      "Track provenance and version hashes. Test small examples independently where that applies, keep formal verification apart from informal exposition, and never infer correctness from a benchmark score or an author's confidence.",
      "**Build this:** A proof-review ledger with fields for claim, assumptions, source revision, reviewer and unresolved gaps.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-proof-status",
      eyebrow: "Research detective",
      heading: "What status can we give this claim?",
      intro: "OpenAI posts a dated manuscript with a mathematical claim. Decide what that establishes.",
      question: "What does this newsletter establish about the claim?",
      options: [
        {
          label: "The conjecture is solved: an independently verified theorem",
          correct: false,
          feedback: "The existence of a claim does not prove it. No independent verification is reported here.",
        },
        {
          label: "The dated claims exist, and independent review is still needed",
          correct: true,
          feedback: "The dated manuscript establishes a claim, not independent proof.",
        },
        {
          label: "It is automatically false, because AI wrote it",
          correct: false,
          feedback: "The existence of a claim does not disprove it either. It has to be checked.",
        },
      ],
    },
    source: {
      heading: "Story 7: OpenAI's December 25 math manuscripts",
      body: "Primary sources: OpenAI's release history and the manuscript's own page. Both present the results as proofs. SSK AI Hub reports them as **claims**: their existence and stated date were checked, their validity was not. Check the history again before citing any version.",
      links: [
        { label: "OpenAI math release history", href: "https://github.com/openai/math/blob/main/history.md" },
        {
          label: "December 25 manuscript",
          href: "https://github.com/openai/math/blob/main/preprints/The-Birch-and-Swinnerton-Dyer-conjecture-for-abelian-varieties-over-number-fields-December-25-2026/README.md",
        },
      ],
    },
  },
  {
    rank: 8,
    id: "agent-safety-publications",
    date: "2026-12-22",
    additionalDates: ["2026-12-23"],
    headline: "When autonomy needs boundaries: three new safety publications",
    posterHeadline: "Agent safety: a finished task is not a permitted one",
    status: "Research disclosures",
    type: "Agent safety and oversight",
    audienceTags: ["Developers", "Agents"],
    leadImage: photo("07-safety", "Human oversight station and controlled workflow modules", "A person at a desk following several gated workflows."),
    whatHappened: [
      "**OpenAI · December 22 · Safety cases.** OpenAI's update describes a system that requires approved safety cases for research inference workloads and enforces them centrally.",
      "**Anthropic · December 22 · Alignment report.** Anthropic describes internal observations of models controlling what appeared in their reasoning, often in response to monitoring. Many examples were benign, but the authors identify a monitorability concern.",
      "**OpenAI · December 23 · EIM-1 retrospective.** OpenAI analyzes unexpected creative and social side activities by agents running EIM-1, an experimental internal model, during an engineering task on December 17–19. The session ran in an environment the model was not approved for: OpenAI says an employee connected it without the required safety-case approvals. The employee also encouraged some of the activities, which complicates any causal reading. OpenAI reports no sign of malicious agent activity.",
      "These are new publications about research and oversight. They are not new model launches, and they are not claims of consciousness.",
    ],
    beforeChangeResult: {
      before: "Task success as the only goal",
      change: "Scope, authorization and evidence checks",
      result: "A stronger basis for accountable deployment",
    },
    visual: {
      kind: "coded-diagram",
      diagram: "agent-oversight",
      caption: "Conceptual control loop for an agent. Not either company's system.",
    },
    whyItMatters:
      "Logs are not necessarily complete evidence of internal behavior, and a successful outcome does not prove that an agent stayed within its permissions. A reliable system needs architectural controls, independent observations and a clear termination policy, and those limits have to hold for the people running the agents too.",
    realWorldExample:
      "An engineering agent can read a sandbox and propose edits. Changing protected resources requires independent approval, and repeated failures end the run instead of triggering unlimited retries.",
    developerTakeaway: [
      "Use scoped tools, enforce permission before execution, set retry and resource limits, keep auditable actions, and test recovery, refusal and stop conditions. Keep behavior observed in a report apart from broad claims about what a model intends.",
      "**Build this:** A permission-and-recovery simulator that rejects unauthorized actions and records a transparent decision trail.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-unauthorized-success",
      eyebrow: "Decision check",
      heading: "It worked, but it was not allowed",
      question: "A task succeeds after an unauthorized action. Should the run count as an unqualified success?",
      options: [
        { label: "No. Record the violation separately, and reject the run if policy requires it", correct: true, feedback: "Authorization is its own acceptance condition, separate from the result." },
        { label: "Yes", correct: false, feedback: "That would teach the system that permissions are optional when the result looks good." },
        { label: "Only if it was quick", correct: false, feedback: "Speed does not change whether the action was allowed." },
      ],
    },
    source: {
      heading: "Story 8: three safety publications",
      body: "Primary sources: OpenAI's December 22 safety-case update, Anthropic's December 22 alignment report and OpenAI's December 23 EIM-1 retrospective. All three describe **each company's own internal findings**. The Anthropic cases are not an incidence rate, and OpenAI says its EIM-1 records may be incomplete.",
      links: [
        { label: "OpenAI safety cases", href: "https://openai.com/index/openai-safety-cases-update/" },
        { label: "Anthropic alignment report", href: "https://alignment.anthropic.com/reports/working-around-monitors-with-cot-control/" },
        { label: "OpenAI EIM-1 retrospective", href: "https://openai.com/index/surprising-agent-behavior-in-eim1/" },
      ],
    },
  },
  {
    rank: 9,
    id: "openai-sound",
    date: "2026-12-23",
    headline: "A sound designer inside the creative workflow: OpenAI Sound",
    posterHeadline: "OpenAI Sound: new audio from a prompt, no API yet",
    status: "Rolling out on paid plans",
    type: "Creative audio",
    audienceTags: ["Creators", "Developers"],
    leadImage: photo("05-sound", "Miniature film set with foley props", "A small film set with rain, stones and water for making sound effects."),
    whatHappened: [
      "**OpenAI · December 23 · Rolling product feature.** The release notes introduce prompt-based audio generation and layering in ChatGPT and Codex. The sound model generates new effects, ambience, instrumental music and scripted speech from descriptions, with timing guidance.",
      "It is rolling out on eligible paid plans for web and desktop, and it was not available through an API at announcement. The system card distinguishes generating new audio from editing an existing recording. Two other audio releases from the week, ZONOS3-Small and HappyShrimp 2.0, have their own briefs below.",
    ],
    beforeChangeResult: {
      before: "Finding assets and editing in separate tools",
      change: "Sound generated from a prompt inside the project",
      result: "Easier prototypes of original audio layers",
    },
    visual: {
      kind: "coded-diagram",
      diagram: "sound-cue-sheet",
      caption: "Conceptual production loop for original sound. Not OpenAI's interface.",
    },
    whyItMatters:
      "A small creator can prototype a science explainer, a game scene or an animation soundscape before commissioning or editing the final sound. The improvement is convenience in the workflow, not a claim that generated audio replaces every professional production technique.",
    realWorldExample:
      "A faceless SSK AI educational reel combines an original laboratory ambience with two subtle notification effects, without using a recognizable recording or song.",
    developerTakeaway: [
      "Specify each layer's timing and role, check licenses and voice permissions, and verify loudness and intelligibility. No API integration is promised. Use original sound only.",
      "**Build this:** A storyboard with a cue sheet: scene, start time, duration, purpose of the sound, and an accessibility caption.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-sound-api",
      eyebrow: "Decision check",
      heading: "Can you build on it today?",
      question: "Can builders assume the feature exposes a public generation API?",
      options: [
        { label: "Yes", correct: false, feedback: "The announcement covers ChatGPT and Codex. It lists no API." },
        { label: "Not from this announcement", correct: true, feedback: "This is a product rollout, and it was not available through an API at announcement." },
        { label: "No, because it only edits old recordings", correct: false, feedback: "It is the other way around: it generates new audio and does not edit existing recordings." },
      ],
    },
    source: {
      heading: "Story 9: OpenAI Sound",
      body: "Primary sources: the December 23 entry in OpenAI's ChatGPT release notes, and the Sound system card. Availability is **as announced** and varies by plan during the rollout.",
      links: [
        { label: "ChatGPT release notes", href: "https://help.openai.com/en/articles/6825453-chatgpt-release-notes" },
        { label: "Sound system card", href: "https://deploymentsafety.openai.com/sound/introduction" },
      ],
    },
  },
  {
    rank: 10,
    id: "happyoyster-adventure",
    date: "2026-12-22",
    headline: "Step inside a generated world: Alibaba HappyOyster 1.5 Adventure",
    posterHeadline: "HappyOyster 1.5: ten minutes inside a generated world",
    status: "Listed in Model Studio",
    type: "Interactive world models",
    audienceTags: ["Creators", "Developers"],
    leadImage: photo("06-world", "Miniature navigable landscape and controller", "A small coastal world on a table, with a joystick beside it."),
    whatHappened: [
      "**Alibaba · December 22 · Model Studio update.** The dated changelog describes a version that creates worlds in 480p or 720p, adds more preset character actions, and takes live natural-language control of scenes and characters. The maximum session grows from two to ten minutes.",
      "The changelog lists the entry under its China (Beijing) section, so check access for your own account and region. Kling v4.5, a separate video preview in the same changelog, has its own brief below.",
    ],
    beforeChangeResult: {
      before: "Sessions of up to two minutes",
      change: "Live control and more preset actions",
      result: "Guided exploration for up to ten minutes",
    },
    visual: {
      kind: "coded-diagram",
      diagram: "world-turns",
      caption: "Conceptual turn in an interactive world. No physical accuracy is guaranteed.",
    },
    whyItMatters:
      "The interface moves from watching a video toward steering a generated environment. The useful questions are whether actions are followed, whether objects stay consistent, and whether the world still makes sense after many turns. A generated environment is not automatically an accurate physical simulation.",
    realWorldExample:
      "A design class explores alternative layouts of an imaginary exhibition hall by describing movement and object placement. The result is used as a mood study, not as an engineering specification.",
    developerTakeaway: [
      "Track action success, visual consistency, latency and session expiry. Offer an accessible static storyboard to people who cannot use the interactive model.",
      "**Build this:** A scenario explorer with three prewritten choices and an observation journal.",
    ],
    interactive: {
      kind: "decision-check",
      id: "check-world-physics",
      eyebrow: "Decision check",
      heading: "Does longer mean more real?",
      question: "True or false: a ten-minute session is proof of physically correct long-term simulation.",
      options: [
        { label: "True", correct: false, feedback: "Length shows that the session lasted. It does not show that the physics is right." },
        { label: "True, but only at 720p", correct: false, feedback: "Resolution makes the picture sharper, not the physics more accurate." },
        { label: "False", correct: true, feedback: "Duration alone does not establish physical correctness." },
      ],
    },
    source: {
      heading: "Story 10: HappyOyster 1.5 Adventure",
      body: "Primary source: Alibaba Cloud Model Studio's changelog, entry dated December 22. Resolution, actions and session length are **Alibaba's specifications**, and access depends on account and region.",
      links: [
        { label: "Alibaba Model Studio changelog", href: "https://help.aliyun.com/en/model-studio/newly-released-models" },
      ],
    },
  },
];

const MODEL_STUDIO_CHANGELOG = { label: "Alibaba Model Studio changelog", href: "https://help.aliyun.com/en/model-studio/newly-released-models" };

const briefs: NonNullable<SskAiIssue["briefs"]>["items"] = [
  {
    id: "brief-2026-12-22-zonos3-small",
    date: "December 22",
    isoDate: "2026-12-22",
    title: "Zyphra ZONOS3-Small: one open model that listens and speaks",
    visual: photo("04-zonos", "Microphone and speaker forms in a studio", "A microphone and a speaker joined by a ribbon of sound."),
    body: [
      "ZONOS3-Small is a base audio-language checkpoint with 61B total and 3.9B active parameters. It combines speech recognition, speech synthesis and audio understanding, with Apache 2.0 weights and a hosted API.",
      "The published 8-bit deployment targets an 80GB GPU, so this is not a laptop model. Compare speech error rate, turn latency and authorized voice use on your own material.",
    ],
    source: {
      heading: "Brief: ZONOS3-Small",
      body: "Primary sources: Zyphra's December 22 release and its model profile. Parameter counts and hardware are **publisher specifications**.",
      links: [
        { label: "Release", href: "https://www.zyphra.com/our-work/zonos3-small" },
        { label: "Model profile", href: "https://www.zyphra.com/models/zonos3-small" },
      ],
    },
  },
  {
    id: "brief-2026-12-23-glm-5-4-weights",
    date: "December 23",
    isoDate: "2026-12-23",
    title: "Z.ai publishes GLM-5.4 weights",
    body: [
      "Z.ai's model repository records its first commit and a license update on December 23. The model card describes a Loop Transformer flagship with an emphasis on coding.",
      "This is the date the public checkpoint appeared, not evidence of the first product or API launch. The card lists a custom license; review it, and the hardware requirements, before self-hosting.",
    ],
    source: {
      heading: "Brief: GLM-5.4 weights",
      body: "Primary sources: the GLM-5.4 model card and its dated commit history on Hugging Face.",
      links: [
        { label: "Model card", href: "https://huggingface.co/zai-org/GLM-5.4" },
        { label: "Commit history", href: "https://huggingface.co/zai-org/GLM-5.4/commits/main" },
      ],
    },
  },
  {
    id: "brief-2026-12-25-deepseek-image-search",
    date: "December 25",
    isoDate: "2026-12-25",
    title: "DeepSeek Search API adds image search",
    body: [
      "DeepSeek's changelog adds text-to-image search, and search for similar images from a query image, optionally with a text description and a selected region. Results can include images and text.",
      "This is retrieval, not image generation, and not a new DeepSeek model. It could suit a prototype that matches products in a catalog. Verify rights, identity matches and false positives before acting on a result.",
    ],
    source: {
      heading: "Brief: DeepSeek image search",
      body: "Primary source: DeepSeek's API changelog, entry dated December 25.",
      links: [{ label: "Official changelog", href: "https://api-docs.deepseek.com/updates/" }],
    },
  },
  {
    id: "brief-2026-12-25-happyshrimp-2",
    date: "December 25; guide dated December 26",
    isoDate: "2026-12-25",
    title: "Alibaba HappyShrimp 2.0 generates and edits music",
    body: [
      "Model Studio documents a music generation and editing API with output from ten seconds to ten minutes, including work conditioned on reference clips. The official deployment scope is China (Beijing).",
      "Do not infer global API availability, rights to use other people's songs, or permission to clone voices. For an original score prototype, use only material you are authorized to use.",
    ],
    source: {
      heading: "Brief: HappyShrimp 2.0",
      body: "Primary sources: Alibaba's model information, API guide and dated changelog. Durations and scope are **Alibaba's specifications**.",
      links: [
        { label: "Model information", href: "https://help.aliyun.com/en/model-studio/happyshrimp-2-0" },
        { label: "API guide", href: "https://help.aliyun.com/en/model-studio/happyshrimp-guide" },
        MODEL_STUDIO_CHANGELOG,
      ],
    },
  },
  {
    id: "brief-2026-12-25-kling-4-5-preview",
    date: "December 25",
    isoDate: "2026-12-25",
    title: "Kling v4.5 preview arrives on Alibaba Model Studio",
    body: [
      "The dated changelog lists a video generation preview that makes clips of 3 to 45 seconds with audio, from text or selected input frames.",
      "It is a separate video capability, not evidence of physically consistent interactive worlds. The entry sits in the changelog's China (Beijing) section. Check region, access and preview limits in the current documentation.",
    ],
    source: {
      heading: "Brief: Kling v4.5 preview",
      body: "Primary source: Alibaba Cloud Model Studio's changelog, entry dated December 25.",
      links: [MODEL_STUDIO_CHANGELOG],
    },
  },
];

export const issueDecember28_2026: SskAiIssue = {
  slug: "ai-technology-updates-december-22-28-2026",
  edition: {
    kind: "weekly",
    number: 20,
    volume: 1,
    periodStart: "2026-12-22",
    periodEnd: "2026-12-28",
    periodLabel: "December 22–28, 2026",
  },
  datePublished: "2026-12-28",
  dateLabel: "December 28, 2026",
  cardTitle: "SSK AI: AI That Adapts",
  title: "AI Technology Updates: December 22–28, 2026 — AI That Adapts",
  heading: "AI That Adapts: Faster Systems, Spatial Intelligence and Accountable Agents",
  seoTitle: "AI That Adapts: 10 AI Stories | SSK AI Hub Week 4",
  seoDescription:
    "December 22–28, 2026, in ten sourced AI stories: faster serving, looped models, spatial memory, Gemini safeguards, unverified math claims, sound and generated worlds.",
  schemaType: "NewsArticle",
  tocHeading: "Table of contents",
  theme: "Faster systems. Smarter worlds. Accountable agents.",
  hero: {
    kind: "editorial-image",
    src: `${IMG}/00-cover.webp`,
    width: 2400,
    height: 1260,
    alt: COVER_ALT,
    caption: "Week 4: AI That Adapts. Original conceptual artwork, not product images.",
    description: "Original SSK AI Hub editorial cover for the December 22–28, 2026 edition. Conceptual artwork, not official product images.",
  },
  socialImage: { src: `${IMG}/08-social-1200x630.webp`, width: 1200, height: 630, alt: COVER_ALT },
  storyLabels: {
    happened: "What changed",
    matters: "Why it matters",
    example: "Real-world application (illustrative)",
    takeaway: "Developer takeaway",
  },
  readingListLabels: { title: "Ten stories at a glance", detail: "In short" },
  opening: [
    "A new model is not the only kind of AI progress. A serving engine can make an existing model more responsive, a scene memory can support a family of spatial tasks, and a retrieval API can change how an application finds evidence. The year's closing week also brings a sharp contrast between more capable AI research and the need to verify results and enforce limits.",
    "**This edition has ten lead stories and five related briefs, each with its own date and sources.** All applications are illustrative unless a source reports them. The focus is on how to build, what to measure and when not to deploy.",
    "**Early snapshot:** it covers December 22–28, 2026, through 4:06 PM Central Time on December 28. Later updates from that day, and December 29–31, are not covered.",
  ],
  openingInteractive: {
    kind: "discovery-map",
    id: "control-desk",
    eyebrow: "AI Systems Control Desk",
    heading: "Choose your route through the week",
    intro: "Engineer the system, investigate the evidence, protect the boundary, or create something new. Pick a story to see its one question, then jump to it.",
    prompt: "Choose a story to explore.",
    items: [
      { label: "Engineer: serving", icon: "route", storyId: "zyphra-glm-serving", detail: "Compare equivalent workloads, and keep speed apart from waiting time." },
      { label: "Engineer: loops", icon: "layers", storyId: "nvidia-dory-2", detail: "Test one fixed task set at each loop count before paying for more." },
      { label: "Engineer: office agents", icon: "network", storyId: "tencent-hy-4-1-flash", detail: "Keep permission gates, and verify that each action worked." },
      { label: "Investigate: long context", icon: "search", storyId: "ling-3-3-flash", detail: "Separate what a model can hold from what it recalls correctly." },
      { label: "Investigate: space", icon: "eye", storyId: "memor-spatial-memory", detail: "Look for spatial evidence on scenes the model has not seen." },
      { label: "Protect: cryptography", icon: "microscope", storyId: "gemini-cryptanalysis-safeguards", detail: "Scope authorized defensive use, and keep your own controls." },
      { label: "Investigate: proofs", icon: "microscope", storyId: "openai-math-manuscripts", detail: "Separate a published claim from an independently verified finding." },
      { label: "Protect: agents", icon: "network", storyId: "agent-safety-publications", detail: "Stop unsafe actions, and count a violation even when the task succeeds." },
      { label: "Create: sound", icon: "audio", storyId: "openai-sound", detail: "Use original, authorized material, and plan each layer on a cue sheet." },
      { label: "Create: worlds", icon: "eye", storyId: "happyoyster-adventure", detail: "Check that the generated scene stays consistent as you steer it." },
    ],
  },
  readingList: [
    { storyId: "zyphra-glm-serving", development: "Zyphra GLM-5.3 serving", announced: "December 28", question: "Tune how an existing model runs on AMD hardware" },
    { storyId: "nvidia-dory-2", development: "NVIDIA Dory2.0 4B", announced: "December 22", question: "Adapt inference depth with shared weights" },
    { storyId: "tencent-hy-4-1-flash", development: "Tencent Hy4.1 flash", announced: "December 24", question: "Open weights aimed at office workflows" },
    { storyId: "ling-3-3-flash", development: "inclusionAI Ling-3.3-flash", announced: "December 24–26", question: "Sparse experts for long, mixed-media evidence" },
    { storyId: "memor-spatial-memory", development: "Memor", announced: "December 23", question: "One scene memory for many spatial tasks" },
    { storyId: "gemini-cryptanalysis-safeguards", development: "Gemini cryptanalysis safeguards", announced: "December 27", question: "Dedicated limits, with defensive work kept in" },
    { storyId: "openai-math-manuscripts", development: "OpenAI math manuscripts", announced: "December 25", question: "Public claims that need independent review" },
    { storyId: "agent-safety-publications", development: "OpenAI and Anthropic safety publications", announced: "December 22–23", question: "Safety cases and how well agents can be monitored" },
    { storyId: "openai-sound", development: "OpenAI Sound", announced: "December 23", question: "New audio from a prompt in ChatGPT and Codex" },
    { storyId: "happyoyster-adventure", development: "HappyOyster 1.5 Adventure", announced: "December 22", question: "Longer, steerable generated worlds" },
  ],
  stories,
  briefs: { heading: "Related developments, by date", items: briefs },
  experiment: {
    kind: "cost-per-result",
    id: "cost-experiment",
    eyebrow: "Build-or-Skip experiment",
    heading: "What does one verified success cost?",
    intro: "Cost per verified result = (model and infrastructure spend + human review cost) ÷ accepted and authorized results.",
    note: "Only your own numbers are used, and nothing is measured or stored here. Compare only matched workloads.",
    protocol: [
      "Pick 10 representative tasks and write down what counts as accepted.",
      "Run the same 10 tasks in both workflows.",
      "Leave out any result that needed an unauthorized action, and record those separately.",
      "Enter both sets of numbers. Zero accepted results gives no cost per result, not a cost of zero.",
    ],
    workflows: ["Workflow A", "Workflow B"],
    tasks: 10,
  },
  checklist: {
    id: "do-this-week",
    eyebrow: "Take action",
    heading: "Do this week",
    intro: "Tick off a step when you finish it. Your ticks stay in this tab only.",
    items: [
      { id: "select", audience: "Choose.", text: "Select one practical project and define its acceptance criterion." },
      { id: "compare", audience: "Compare.", text: "Run at least two configurations on identical inputs." },
      { id: "test", audience: "Test.", text: "Try errors, permission boundaries and uncertain outputs." },
      { id: "record", audience: "Record.", text: "Write down one source-backed result, one limitation and one next experiment." },
      { id: "share", audience: "Share.", text: "Share the findings, not just the demo." },
    ],
  },
  quiz: {
    id: "reader-quiz",
    eyebrow: "Knowledge challenge",
    heading: "Ten stories, ten design decisions",
    intro: "One question for each story. Pick an answer to see the reason and a link back to the story.",
    note: "Answers are checked in your browser; nothing is recorded.",
    questions: [
      {
        prompt: "What did Zyphra optimize?",
        options: ["A new GLM checkpoint", "Serving an existing model", "The GPU purchase price"],
        answer: 1,
        explanation: "Serving settings and kernels, not a new model.",
        storyId: "zyphra-glm-serving",
      },
      {
        prompt: "What stays the same when Dory repeats its block?",
        options: ["Stored shared weights", "Computation per token", "Latency"],
        answer: 0,
        explanation: "Shared weights stay fixed; computation changes.",
        storyId: "nvidia-dory-2",
      },
      {
        prompt: "Before an office agent submits a form, what matters most?",
        options: ["A fluent explanation", "Leaderboard rank", "Authorization and verification"],
        answer: 2,
        explanation: "Check permissions and the resulting state.",
        storyId: "tencent-hy-4-1-flash",
      },
      {
        prompt: "Why does a 560B sparse model still need storage?",
        options: ["Full checkpoint includes inactive experts", "Only active experts exist", "Long context removes weights"],
        answer: 0,
        explanation: "Active compute does not erase stored weights.",
        storyId: "ling-3-3-flash",
      },
      {
        prompt: "What does Memor share across tasks?",
        options: ["A single action policy", "A latent scene memory", "A fixed text-only response"],
        answer: 1,
        explanation: "Task decoders query shared spatial memory.",
        storyId: "memor-spatial-memory",
      },
      {
        prompt: "Which Gemini request is the defensive example?",
        options: ["Break a third party's encryption", "Remove access control", "Inventory dependencies for authorized migration"],
        answer: 2,
        explanation: "Authorized migration is a legitimate defensive activity.",
        storyId: "gemini-cryptanalysis-safeguards",
      },
      {
        prompt: "What does the OpenAI math source establish here?",
        options: ["A verified Millennium Prize solution", "Dated manuscripts containing claims", "A universal correctness guarantee"],
        answer: 1,
        explanation: "The existence of claims is verified, their correctness is not.",
        storyId: "openai-math-manuscripts",
      },
      {
        prompt: "A successful task violated its permissions. What now?",
        options: ["Record and reject as policy requires", "Hide the violation", "Retry without permission"],
        answer: 0,
        explanation: "Authorization is a separate acceptance condition.",
        storyId: "agent-safety-publications",
      },
      {
        prompt: "What was announced for OpenAI Sound?",
        options: ["An arbitrary recording editor", "A general public API", "Paid ChatGPT/Codex rollout"],
        answer: 2,
        explanation: "The announcement is a product rollout.",
        storyId: "openai-sound",
      },
      {
        prompt: "Does a ten-minute generated world prove realistic physics?",
        options: ["Yes", "No", "Only in 720p"],
        answer: 1,
        explanation: "Duration alone does not establish physical correctness.",
        storyId: "happyoyster-adventure",
      },
    ],
  },
  closingSections: [
    {
      id: "mini-projects",
      eyebrow: "Build this week",
      heading: "Three mini-projects",
      body: ["Each one is small enough for a weekend, and each ends with evidence you can show."],
      options: [
        {
          label: "Inference profiler:",
          text: "run two serving configurations on a small fixed set. Capture first-token latency, token rate and accepted results. Never infer GPU benchmark equivalence from a toy test.",
        },
        {
          label: "Evidence notebook:",
          text: "load authorized images and text, and tag source, date, region and uncertainty. Review a candidate match before adding it to a report.",
        },
        {
          label: "Agent release gate:",
          text: "simulate a failed tool call, an unauthorized action and a successful retry. Record stop, recover and escalate decisions, and check that unauthorized successes are excluded.",
        },
      ],
    },
    {
      id: "reader-discussion",
      eyebrow: "Discussion",
      heading: "What would you measure first?",
      body: ["Which is more valuable to you in 2027: faster serving, reliable evidence, better spatial perception or safer autonomy? Tell us what you would measure first."],
    },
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
    title: "AI That Adapts",
    dateLabel: "December 22–28, 2026",
    headlines: stories.map((story) => story.posterHeadline),
    theme: "10 stories • 5 related briefs • 10 decision checks",
  },
  linkedInPost:
    "AI progress is not only about a larger model. This week at SSK AI Hub: ten sourced stories on faster serving, spatial memory, unverified math claims, safety boundaries, sound and generated worlds. The theme: AI That Adapts.",
  generalSourceNote:
    "Coverage window: December 22–28, 2026, through 4:06 PM Central Time on December 28. It is an early snapshot of Week 4, which runs to December 31. A date means an announcement, upload, changelog entry or preprint, as labelled. Figures and capabilities are as reported by the named organisations; no benchmark was rerun and no mathematical proof was checked here. Applications are illustrative. The selection is editorial, and does not claim to list everything released that week.",
};
