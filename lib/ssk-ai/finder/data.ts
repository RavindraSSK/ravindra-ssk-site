/**
 * AI Model Finder, the facts. UPDATE THIS FILE when a model, a price or a date changes,
 * then run `node scripts/check-model-finder.mjs`, which tries every combination of answers.
 *
 * Prices are USD list prices per million tokens, standard tier. Scores and test costs are
 * from Artificial Analysis, so the order of the models is not SSK AI Hub's opinion. The
 * rules that turn answers into a pick are in ./recommend.ts.
 */

export const CHECKED = "2026-12-28";
export const CHECKED_LABEL = "December 28, 2026";
export const EDITION_LABEL = "Edition 02, December 2026";

export type Link = { label: string; href: string };

export type TextModel = {
  id: string;
  name: string;
  company: string;
  apiId: string;
  released: string;
  input: number;
  output: number;
  /** A higher price for the whole request once its prompt is longer than `over` tokens. */
  long?: { over: number; input: number; output: number };
  /** Artificial Analysis Intelligence Index v5.1.1: at the lightest and the heaviest thinking setting. */
  score: { low: number; high: number };
  /** What one test task cost Artificial Analysis, from the cheapest to the dearest setting. */
  taskCost: { low: number; high: number };
  /** Has a free API tier. */
  free?: boolean;
  /** The weights can be downloaded and run on your own servers. */
  open?: boolean;
  brief: string;
  goodAt: string;
  watch: string;
  /** Earliest date the maker says it could be retired. */
  supportedUntil?: string;
  source: Link;
};

const CLAUDE_PRICING = { label: "Anthropic pricing", href: "https://platform.claude.com/docs/en/about-claude/pricing" };
const OPENAI_PRICING = { label: "OpenAI pricing", href: "https://developers.openai.com/api/docs/pricing" };
const GEMINI_PRICING = { label: "Gemini API pricing", href: "https://ai.google.dev/gemini-api/docs/pricing" };
const MISTRAL_NOTE = {
  label: "Mistral release note",
  href: "https://docs.mistral.ai/resources/release-notes/2026-12-17-mistral-5-nano-and-flash-public-preview",
};

export const TEXT_MODELS: readonly TextModel[] = [
  {
    id: "opus-5-6",
    name: "Claude Opus 5.6",
    company: "Anthropic",
    apiId: "claude-opus-5-6",
    released: "December 21, 2026",
    input: 4,
    output: 20,
    score: { low: 59, high: 65 },
    taskCost: { low: 1.44, high: 11.54 },
    brief: "The highest score in this list, for work where a mistake costs more than the bill.",
    goodAt: "Long coding jobs, agents that run for many steps, and demanding knowledge work.",
    watch: "Its top score needs the heaviest thinking setting, which cost about eight times as much per test task as the lightest one.",
    supportedUntil: "December 21, 2027",
    source: CLAUDE_PRICING,
  },
  {
    id: "fable-5-2",
    name: "Claude Fable 5.2",
    company: "Anthropic",
    apiId: "claude-fable-5-2",
    released: "November 9, 2026",
    input: 8,
    output: 40,
    score: { low: 51, high: 62 },
    taskCost: { low: 3.74, high: 32.67 },
    brief: "A specialist for the hardest long-running reasoning, at twice the price of Opus 5.6.",
    goodAt: "Demanding reasoning and long agent work. Anthropic points to it when Opus 5.6 at higher effort still falls short in your own tests.",
    watch: "It scores below Opus 5.6 on this index and costs twice as much per token. Try Opus 5.6 first.",
    supportedUntil: "November 9, 2027",
    source: CLAUDE_PRICING,
  },
  {
    id: "gpt-6-3-astra",
    name: "GPT-6.3 Astra",
    company: "OpenAI",
    apiId: "gpt-6.3-astra",
    released: "December 11, 2026",
    input: 8,
    output: 40,
    long: { over: 272_000, input: 16, output: 60 },
    score: { low: 39, high: 61 },
    taskCost: { low: 0.41, high: 30.53 },
    brief: "OpenAI's flagship, for hard projects and for reasoning over audio and video.",
    goodAt: "Complex work from start to finish, and prompts that mix text with images, audio or video.",
    watch: "Prompts over 272,000 tokens cost twice as much for input and half as much again for output, on the whole request.",
    source: OPENAI_PRICING,
  },
  {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    company: "Google",
    apiId: "gemini-4-neon",
    released: "November 18, 2026",
    input: 3,
    output: 15,
    score: { low: 39, high: 59 },
    taskCost: { low: 1.02, high: 7.54 },
    brief: "Google's highest-scoring model here, with one price however long the prompt is.",
    goodAt: "Research, coding agents and long documents, with no surcharge up to one million tokens.",
    watch: "No free tier. Claude Sonnet 5.6 has the same score for less per token, so test both on your own work.",
    source: GEMINI_PRICING,
  },
  {
    id: "sonnet-5-6",
    name: "Claude Sonnet 5.6",
    company: "Anthropic",
    apiId: "claude-sonnet-5-6",
    released: "December 21, 2026",
    input: 2,
    output: 10,
    score: { low: 46, high: 59 },
    taskCost: { low: 0.56, high: 7.96 },
    brief: "Close to the top scores at half the token price of Opus 5.6.",
    goodAt: "Everyday coding, analysis and agents, where you want a strong answer without the top price.",
    watch: "At its heaviest thinking setting a test task cost slightly more than on Neon, so the lower token price does not always mean a lower bill.",
    supportedUntil: "December 21, 2027",
    source: CLAUDE_PRICING,
  },
  {
    id: "gemini-helium",
    name: "Gemini Helium",
    company: "Google",
    apiId: "gemini-helium",
    released: "December 18, 2026",
    input: 1.5,
    output: 7.5,
    score: { low: 21, high: 55 },
    taskCost: { low: 0.15, high: 3.8 },
    free: true,
    brief: "The lowest token price here for a score above 50, and you can start for free.",
    goodAt: "Everyday apps, agents with many steps, and learning, because the free tier covers input and output.",
    watch: "The gap between its light and heavy settings is wide: 21 against 55. On the free tier, Google may use your content to improve its products.",
    source: GEMINI_PRICING,
  },
  {
    id: "gemini-4-carbon",
    name: "Gemini 4 Carbon",
    company: "Google",
    apiId: "gemini-4-carbon",
    released: "November 10, 2026",
    input: 4,
    output: 20,
    score: { low: 50, high: 55 },
    taskCost: { low: 7.45, high: 8.75 },
    brief: "A deep-reasoning model that Helium now matches on this index for much less.",
    goodAt: "Problems where Google's own guidance or your tests point to it.",
    watch: "The same score as Gemini Helium at more than twice the token price. Test Helium and Neon before paying for it.",
    source: GEMINI_PRICING,
  },
  {
    id: "gpt-6-2-sol",
    name: "GPT-6.2 Sol",
    company: "OpenAI",
    apiId: "gpt-6.2-sol",
    released: "November 17, 2026",
    input: 2,
    output: 10,
    long: { over: 272_000, input: 4, output: 15 },
    score: { low: 36, high: 54 },
    taskCost: { low: 0.22, high: 1.14 },
    brief: "A steady all-rounder whose real cost stays low even when it thinks hard.",
    goodAt: "Everyday coding and agents at scale. Its dearest setting cost $1.14 per test task, the lowest of any model above 50.",
    watch: "Prompts over 272,000 tokens move the whole request to a higher price.",
    source: OPENAI_PRICING,
  },
  {
    id: "deepseek-v4-1-flash",
    name: "DeepSeek V4.1 Flash",
    company: "DeepSeek",
    apiId: "deepseek-flash",
    released: "December 14, 2026",
    input: 0.3,
    output: 1.2,
    score: { low: 37, high: 40 },
    taskCost: { low: 1.14, high: 1.17 },
    open: true,
    brief: "The highest-scoring model in this list that you can also run on your own servers.",
    goodAt: "Low-cost apps and private deployments, with image input and a permissive license.",
    watch: "Shown at the peak price. Off-peak hours cost half. Running it yourself still needs serious hardware, and on DeepSeek's own API you should check where data is processed.",
    source: { label: "DeepSeek pricing", href: "https://api-docs.deepseek.com/quick_start/pricing" },
  },
  {
    id: "muse-ember-1-1",
    name: "Muse Ember 1.1",
    company: "Meta",
    apiId: "muse-ember-1.1",
    released: "December 8, 2026",
    input: 0.07,
    output: 0.35,
    score: { low: 34, high: 37 },
    taskCost: { low: 0.066, high: 0.0932 },
    brief: "The lowest input price in this list, with a mid-range score.",
    goodAt: "High-volume jobs: sorting, extracting, tagging, and small steps handed over by a stronger model.",
    watch: "Do not give it your hardest reasoning. Check Meta's region and account rules before you build on it.",
    source: { label: "Muse Ember 1.1 on OpenRouter", href: "https://openrouter.ai/meta/muse-ember-1.1" },
  },
  {
    id: "mistral-5-flash",
    name: "Mistral 5 Flash",
    company: "Mistral",
    apiId: "mistral-5-flash",
    released: "December 17, 2026",
    input: 0.21,
    output: 0.6,
    score: { low: 37, high: 37 },
    taskCost: { low: 0.97, high: 0.97 },
    open: true,
    brief: "Open weights from a European maker, at a low hosted price.",
    goodAt: "Teams that want a hosted API now and the option to run the weights themselves later.",
    watch: "A public preview, so expect changes. The license limits hosting services and very large companies.",
    source: MISTRAL_NOTE,
  },
  {
    id: "mistral-5-nano",
    name: "Mistral 5 Nano",
    company: "Mistral",
    apiId: "mistral-5-nano",
    released: "December 17, 2026",
    input: 0.105,
    output: 0.3,
    score: { low: 34, high: 34 },
    taskCost: { low: 0.57, high: 0.57 },
    open: true,
    brief: "The cheapest model here that you can also run yourself.",
    goodAt: "Simple, frequent tasks, and private setups with one strong data-center GPU.",
    watch: "A public preview. All 95 billion parameters still have to fit in memory, though only 6.7 billion are active at once.",
    source: MISTRAL_NOTE,
  },
  {
    id: "haiku-5-5",
    name: "Claude Haiku 5.5",
    company: "Anthropic",
    apiId: "claude-haiku-5-5",
    released: "October 7, 2026",
    input: 0.1,
    output: 0.5,
    long: { over: 100_000, input: 0.5, output: 2.5 },
    score: { low: 17, high: 34 },
    taskCost: { low: 0.18, high: 2.28 },
    brief: "A quick, low-cost helper for classification, extraction and routing.",
    goodAt: "Short, frequent requests where speed matters more than deep reasoning.",
    watch: "Prompts over 100,000 tokens cost five times as much, on the whole request.",
    supportedUntil: "October 7, 2027",
    source: CLAUDE_PRICING,
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    company: "OpenAI",
    apiId: "gpt-6-luna",
    released: "September 22, 2026",
    input: 0.1,
    output: 0.5,
    long: { over: 272_000, input: 0.2, output: 0.75 },
    score: { low: 9, high: 24 },
    taskCost: { low: 0.0048, high: 0.27 },
    brief: "OpenAI's smallest model, and its named replacement for GPT-4o and GPT-4.1.",
    goodAt: "Focused, repeated tasks, and moving an old GPT-4o app before it shuts down.",
    watch: "The lowest score in this list. Re-test your prompts before you switch, and move up to Sol if quality drops.",
    source: OPENAI_PRICING,
  },
];

/* ------------------------------------------------------------ media models */

export type MediaModel = {
  id: string;
  name: string;
  company: string;
  released: string;
  /** USD for one unit of the job: an image, a second of video, a minute of audio. */
  unitPrice: number;
  priceNote: string;
  free?: boolean;
  brief: string;
  goodAt: string;
  watch: string;
  source: Link;
};

export const MEDIA_MODELS: readonly MediaModel[] = [
  {
    id: "nano-banana-3",
    name: "Nano Banana 3",
    company: "Google",
    released: "December 8, 2026",
    unitPrice: 0.0336,
    priceNote: "$0.0336 for a 1K image, $0.0504 at 2K, $0.113 at 4K",
    brief: "Predictable prices, and edits that touch only the part you choose.",
    goodAt: "Product shots, layered files, transparent backgrounds and careful edits, up to 8K.",
    watch: "No free API tier. Text and thinking tokens are billed on top of the image.",
    source: GEMINI_PRICING,
  },
  {
    id: "gpt-image-2-6",
    name: "GPT Image 2.6 Sunburst",
    company: "OpenAI",
    released: "November 4, 2026",
    unitPrice: 0.053,
    priceNote: "about $0.053 for a 1024-pixel image at high quality; billed by tokens, from about $0.025 to $0.21",
    brief: "The higher-ranked of the two in independent blind votes.",
    goodAt: "Detailed scenes and strong first results from a written prompt.",
    watch: "OpenAI bills by tokens, so the price of one picture moves a lot with size and quality.",
    source: OPENAI_PRICING,
  },
  {
    id: "gemini-omni-1-2-flash",
    name: "Gemini Omni 1.2 Flash",
    company: "Google",
    released: "November 5, 2026",
    unitPrice: 0.07,
    priceNote: "about $0.07 for each second at 720p",
    brief: "Short clips with sound, at about one dollar for 15 seconds.",
    goodAt: "Social clips, product demos and storyboards, with edits by prompt.",
    watch: "Clips stop at 15 seconds, and there is no free API tier. Retries cost the same as the first try.",
    source: GEMINI_PRICING,
  },
  {
    id: "gemini-live-1",
    name: "Gemini Live 1",
    company: "Google",
    released: "December 16, 2026",
    unitPrice: 0.023,
    priceNote: "about $0.005 a minute in and $0.018 a minute out; earlier turns are billed again",
    free: true,
    brief: "The cheapest way to start with live voice, with a free tier.",
    goodAt: "Prototypes, tutors and helpers with short conversations.",
    watch: "It bills by tokens and counts the conversation so far, so long calls get dearer as they go.",
    source: GEMINI_PRICING,
  },
  {
    id: "gpt-live-1-2",
    name: "GPT-Live-1.2",
    company: "OpenAI",
    released: "December 18, 2026",
    unitPrice: 0.05,
    priceNote: "$0.05 a minute for audio, $0.07 with video, $0.02 on standby",
    brief: "Listens while it speaks, at a flat price per minute.",
    goodAt: "Phone-style assistants where people interrupt, and help with something on camera.",
    watch: "The model that handles harder requests behind it is billed separately.",
    source: OPENAI_PRICING,
  },
  {
    id: "gemini-live-duplex-1",
    name: "Gemini Live Duplex 1",
    company: "Google",
    released: "December 16, 2026",
    unitPrice: 0.09,
    priceNote: "$0.09 a minute for audio, $0.105 with video, plus thinking tokens",
    free: true,
    brief: "Google's version of a voice that listens while it speaks.",
    goodAt: "Interruptible conversations inside Google's tools, with a free tier to test on.",
    watch: "Silence is billed while the session is open, and it costs more per minute than GPT-Live-1.2.",
    source: GEMINI_PRICING,
  },
  {
    id: "gemini-transcribe-1",
    name: "Gemini Transcribe 1",
    company: "Google",
    released: "December 10, 2026",
    unitPrice: 0.0032,
    priceNote: "about $0.0032 a minute, input and text together",
    free: true,
    brief: "The lowest price per minute here, and free to start.",
    goodAt: "Lectures, meetings and custom terms such as product names.",
    watch: "On the free tier, Google may use your content to improve its products. Do not send private recordings there.",
    source: GEMINI_PRICING,
  },
  {
    id: "voxtral-mini-3-1",
    name: "Voxtral Mini Transcribe 3.1",
    company: "Mistral",
    released: "December 21, 2026",
    unitPrice: 0.0035,
    priceNote: "$0.0035 a minute",
    brief: "Recorded audio in 54 languages, with labels for who is speaking.",
    goodAt: "Large archives of calls, interviews and lectures.",
    watch: "A public preview. For live captions you need its realtime version, at $0.008 a minute.",
    source: {
      label: "Mistral release note",
      href: "https://docs.mistral.ai/resources/release-notes/2026-12-21-voxtral-3-1-audio-family",
    },
  },
  {
    id: "voxtral-small-3-1",
    name: "Voxtral Small Transcribe 3.1",
    company: "Mistral",
    released: "December 21, 2026",
    unitPrice: 0.004,
    priceNote: "$0.004 a minute",
    brief: "Mistral's most accurate transcription model, for $0.0005 a minute more.",
    goodAt: "Recordings where a wrong word matters.",
    watch: "A public preview, and the accuracy claim is Mistral's own. Check names and numbers by ear.",
    source: {
      label: "Mistral release note",
      href: "https://docs.mistral.ai/resources/release-notes/2026-12-21-voxtral-3-1-audio-family",
    },
  },
];

/* --------------------------------------------------------------- the jobs */

export type TextJob = {
  kind: "text";
  id: string;
  label: string;
  hint: string;
  /** Tokens in one typical request; the reader can change them in the calculator. */
  tokens: { input: number; output: number };
  /** Lowest score considered at all, and the score that counts as strong enough. */
  bar: { min: number; strong: number };
  test: string;
};

export type MediaJob = {
  kind: "media";
  id: string;
  label: string;
  hint: string;
  unit: string;
  units: { small: number; medium: number; large: number };
  /** Model ids, best first, for each priority. */
  order: { cost: readonly string[]; balanced: readonly string[]; quality: readonly string[] };
  /** Why the first model of each order comes first. */
  basis: { cost: string; balanced: string; quality: string };
  /** "None of the ___ models here has a free API tier." */
  noun: string;
  test: string;
};

const VIDEO_BASIS =
  "It is the only video model whose price we could check on the maker's own page, so there is no real comparison yet. Kling v4.5, in preview on Alibaba Model Studio, makes longer clips of up to 45 seconds.";

export const JOBS: readonly (TextJob | MediaJob)[] = [
  {
    kind: "text",
    id: "coding",
    label: "Coding",
    hint: "Write, fix and review code",
    tokens: { input: 8_000, output: 2_000 },
    bar: { min: 30, strong: 50 },
    test: "Take three bugs you have already fixed. Give each model the code from before the fix, run your tests on its answer, and count how many pass the first time.",
  },
  {
    kind: "text",
    id: "agents",
    label: "Agents",
    hint: "Many steps, tools and files",
    tokens: { input: 30_000, output: 4_000 },
    bar: { min: 35, strong: 50 },
    test: "Give each model the same five-step task with one step that must fail. See whether it notices, stops or recovers, and add up the cost of every call, not only the last one.",
  },
  {
    kind: "text",
    id: "research",
    label: "Research and long documents",
    hint: "Read, compare and summarize",
    tokens: { input: 60_000, output: 3_000 },
    bar: { min: 30, strong: 50 },
    test: "Use one long document you know well. Ask five questions with answers on different pages, and check every page reference yourself.",
  },
  {
    kind: "text",
    id: "chat",
    label: "Chat assistant",
    hint: "Answer customers or students",
    tokens: { input: 1_500, output: 400 },
    bar: { min: 20, strong: 35 },
    test: "Collect twenty real questions, including three it should refuse or hand over. Read the answers side by side without looking at the model names.",
  },
  {
    kind: "text",
    id: "writing",
    label: "Writing and study",
    hint: "Drafts, notes and explanations",
    tokens: { input: 3_000, output: 1_000 },
    bar: { min: 30, strong: 50 },
    test: "Give each model the same rough notes. Compare how much you have to change before you would put your name on the result.",
  },
  {
    kind: "text",
    id: "bulk",
    label: "High-volume simple tasks",
    hint: "Sort, tag and extract",
    tokens: { input: 800, output: 100 },
    bar: { min: 20, strong: 30 },
    test: "Label 100 items by hand first. Run every model on the same 100 and compare the error rate next to the price.",
  },
  {
    kind: "media",
    id: "images",
    label: "Images",
    hint: "Create and edit pictures",
    unit: "image",
    units: { small: 50, medium: 1_000, large: 20_000 },
    order: {
      cost: ["nano-banana-3", "gpt-image-2-6"],
      balanced: ["nano-banana-3", "gpt-image-2-6"],
      quality: ["gpt-image-2-6", "nano-banana-3"],
    },
    basis: {
      cost: "Nano Banana 3 has the lower price for an image of about the same size.",
      balanced: "Nano Banana 3 has a fixed, lower price for each image, and good control over small edits.",
      quality: "GPT Image 2.6 ranked higher in Artificial Analysis blind votes in December 2026.",
    },
    noun: "image",
    test: "Use one brief with a product, a person and some text in the picture. Ask for the same small edit twice, and check what else changed.",
  },
  {
    kind: "media",
    id: "video",
    label: "Video",
    hint: "Short clips from a prompt",
    unit: "second",
    units: { small: 60, medium: 1_200, large: 12_000 },
    order: { cost: ["gemini-omni-1-2-flash"], balanced: ["gemini-omni-1-2-flash"], quality: ["gemini-omni-1-2-flash"] },
    basis: {
      cost: VIDEO_BASIS,
      balanced: VIDEO_BASIS,
      quality: VIDEO_BASIS,
    },
    noun: "video",
    test: "Make the same eight-second scene three times. Look at hands, text and whether objects stay the same from start to end.",
  },
  {
    kind: "media",
    id: "voice",
    label: "Voice conversation",
    hint: "Talk with people live",
    unit: "minute",
    units: { small: 60, medium: 3_000, large: 60_000 },
    order: {
      cost: ["gemini-live-1", "gpt-live-1-2", "gemini-live-duplex-1"],
      balanced: ["gpt-live-1-2", "gemini-live-1", "gemini-live-duplex-1"],
      quality: ["gpt-live-1-2", "gemini-live-duplex-1", "gemini-live-1"],
    },
    basis: {
      cost: "Gemini Live 1 has the lowest price per minute for a short conversation. We found no neutral score that covers all three voice models.",
      balanced: "GPT-Live-1.2 is the cheaper of the two that can listen while they speak. We found no neutral score that covers all three voice models.",
      quality: "It can listen while it speaks, which makes a conversation feel natural. We found no neutral score that covers all three, so try the others by ear.",
    },
    noun: "voice",
    test: "Call it from a noisy room, interrupt it twice and change your mind once. Time how long it takes to react.",
  },
  {
    kind: "media",
    id: "transcription",
    label: "Transcription",
    hint: "Turn recordings into text",
    unit: "minute",
    units: { small: 60, medium: 3_000, large: 60_000 },
    order: {
      cost: ["gemini-transcribe-1", "voxtral-mini-3-1", "voxtral-small-3-1"],
      balanced: ["voxtral-mini-3-1", "gemini-transcribe-1", "voxtral-small-3-1"],
      quality: ["voxtral-small-3-1", "voxtral-mini-3-1", "gemini-transcribe-1"],
    },
    basis: {
      cost: "Gemini Transcribe 1 has the lowest price per minute here.",
      balanced: "Voxtral Mini labels who is speaking, in 54 languages, for almost the lowest price.",
      quality: "Mistral names Voxtral Small as its most accurate model. That is the maker's claim, not an independent result.",
    },
    noun: "transcription",
    test: "Use ten minutes of your own audio with names, numbers and two speakers. Count the wrong words, and check who said what.",
  },
];

/* ------------------------------------------------------------ retirements */

export type Change = {
  date: string;
  name: string;
  /** "earliest" is a first possible date, which the maker may still move. */
  kind: "shutdown" | "earliest" | "price" | "reroute";
  what: string;
  action: string;
  /** Words people may search for: API ids and short names. */
  ids: string;
  source: Link;
};

const OPENAI_CHANGES = { label: "OpenAI deprecations", href: "https://developers.openai.com/api/docs/deprecations" };
const CLAUDE_CHANGES = { label: "Anthropic model status", href: "https://platform.claude.com/docs/en/about-claude/model-deprecations" };
const GEMINI_CHANGES = { label: "Gemini deprecations", href: "https://ai.google.dev/gemini-api/docs/deprecations" };

/** Oldest first. */
export const CHANGES: readonly Change[] = [
  {
    date: "2026-11-30",
    name: "Claude Sonnet 4.5",
    kind: "shutdown",
    what: "Retired from the Claude API.",
    action: "Move to Claude Sonnet 5.6. Amazon Bedrock follows its own, later date.",
    ids: "claude-sonnet-4-5 anthropic",
    source: CLAUDE_CHANGES,
  },
  {
    date: "2026-12-01",
    name: "Gemini 2.5 Pro and 2.5 Flash",
    kind: "reroute",
    what: "Requests now go to newer Gemini models, at the newer models' prices.",
    action: "Choose a model yourself, such as Gemini Helium, and test your prompts again.",
    ids: "gemini-2.5-pro gemini-2.5-flash google",
    source: GEMINI_CHANGES,
  },
  {
    date: "2027-01-01",
    name: "Gemini 3.8 Flash",
    kind: "price",
    what: "The introductory price ends. Input and output both double, to $1.50 and $7.50 per million tokens.",
    action: "From that day it costs the same as the newer Gemini Helium, so test Helium now.",
    ids: "gemini-3.8-flash google price increase",
    source: GEMINI_PRICING,
  },
  {
    date: "2027-01-06",
    name: "OpenAI text-to-speech: tts-1, tts-1-hd and gpt-4o-mini-tts",
    kind: "shutdown",
    what: "These speech models stop working in the API.",
    action: "OpenAI names gpt-realtime-2.1-mini as the replacement. It uses a different API, so plan time for the change.",
    ids: "tts-1 tts-1-hd gpt-4o-mini-tts speech voice",
    source: OPENAI_CHANGES,
  },
  {
    date: "2027-01-14",
    name: "GPT-4o, GPT-4o mini, GPT-4.1 and GPT-4.1 mini",
    kind: "shutdown",
    what: "They leave the OpenAI API, together with models fine-tuned from them.",
    action: "OpenAI names GPT-6 Luna as the replacement. If its quality is too low for you, try GPT-6.2 Sol.",
    ids: "gpt-4o gpt-4o-mini gpt-4.1 gpt-4.1-mini fine-tuned openai",
    source: OPENAI_CHANGES,
  },
  {
    date: "2027-01-20",
    name: "OpenAI realtime and audio: gpt-realtime, gpt-audio and the GPT-4o versions",
    kind: "shutdown",
    what: "The older live-voice and audio models stop working.",
    action: "Move to gpt-realtime-2.1 for live voice, or gpt-audio-1.5 for audio.",
    ids: "gpt-realtime gpt-audio gpt-4o-realtime gpt-4o-audio voice",
    source: OPENAI_CHANGES,
  },
  {
    date: "2027-01-22",
    name: "Claude Opus 4.5",
    kind: "shutdown",
    what: "Retires from the Claude API.",
    action: "Move to Claude Opus 5.6 or Opus 5.5. Amazon Bedrock follows its own date.",
    ids: "claude-opus-4-5 anthropic",
    source: CLAUDE_CHANGES,
  },
  {
    date: "2027-02-10",
    name: "GPT Image 2",
    kind: "shutdown",
    what: "The older image model stops working.",
    action: "Move to GPT Image 2.6, Sunburst for quality or Flare for speed.",
    ids: "gpt-image-2 images openai",
    source: OPENAI_CHANGES,
  },
  {
    date: "2027-02-26",
    name: "Whisper and the GPT-4o transcription models",
    kind: "shutdown",
    what: "whisper-1, gpt-4o-transcribe and gpt-4o-mini-transcribe stop working in the API.",
    action: "Move to gpt-transcribe or gpt-live-transcribe. The downloadable Whisper weights are not affected.",
    ids: "whisper-1 whisper gpt-4o-transcribe gpt-4o-mini-transcribe speech to text",
    source: OPENAI_CHANGES,
  },
  {
    date: "2027-03-15",
    name: "Gemini 2.5 Flash Image, the first Nano Banana",
    kind: "earliest",
    what: "This is the earliest date Google gives, and it can still move.",
    action: "Google names Gemini 3.1 Flash-Lite Image. For newer features, look at Nano Banana 3.",
    ids: "gemini-2.5-flash-image nano banana google images",
    source: GEMINI_CHANGES,
  },
  {
    date: "2027-04-01",
    name: "GPT-5.1, GPT-5.3-Codex and GPT-5.4 nano",
    kind: "shutdown",
    what: "They leave the OpenAI API.",
    action: "Move to GPT-6.2 Sol, or to GPT-6 Luna for the smallest jobs.",
    ids: "gpt-5.1 gpt-5.3-codex gpt-5.4-nano openai",
    source: OPENAI_CHANGES,
  },
  {
    date: "2027-05-07",
    name: "Gemini 3.1 Flash-Lite",
    kind: "earliest",
    what: "This is the earliest date Google gives, and it can still move.",
    action: "Google names Gemini 3.5 Flash-Lite as the replacement.",
    ids: "gemini-3.1-flash-lite google",
    source: GEMINI_CHANGES,
  },
  {
    date: "2027-06-01",
    name: "GPT-Live-1 and gpt-realtime-2",
    kind: "shutdown",
    what: "Both live-voice models stop working.",
    action: "Move to GPT-Live-1.1 or newer, and to gpt-realtime-2.1.",
    ids: "gpt-live-1 gpt-realtime-2 voice openai",
    source: OPENAI_CHANGES,
  },
];

export const SOURCES: readonly (Link & { covers: string })[] = [
  { label: "Artificial Analysis, model list", href: "https://artificialanalysis.ai/models/releases", covers: "Scores, cost per test task and open-weight status" },
  { ...OPENAI_PRICING, covers: "GPT prices and the 272,000-token rule" },
  { ...OPENAI_CHANGES, covers: "OpenAI shutdown dates" },
  { ...CLAUDE_PRICING, covers: "Claude prices and the Haiku 100,000-token rule" },
  { ...CLAUDE_CHANGES, covers: "Claude retirement dates" },
  { ...GEMINI_PRICING, covers: "Gemini, Nano Banana, Omni and Live prices, and free tiers" },
  { ...GEMINI_CHANGES, covers: "Gemini shutdown dates" },
  { label: "DeepSeek pricing", href: "https://api-docs.deepseek.com/quick_start/pricing", covers: "Peak and off-peak prices" },
];
