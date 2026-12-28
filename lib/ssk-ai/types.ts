import type { EditionKind } from "./schedule";

export type ApplicationKind = "demonstrated" | "potential";

export type StoryApplication = {
  text: string;
  kind: ApplicationKind;
  attribution?: string;
};

export type BeforeChangeResult = {
  before: string;
  change: string;
  result: string;
};

export type CodedDiagramId =
  | "qwen-moe"
  | "mai-thinking"
  | "nvidia-switchyard"
  | "openai-daybreak"
  | "tiered-ops"
  | "weathernext-ensemble"
  | "agent-plugins"
  | "policy-gate"
  | "spade-loop"
  | "biomarker-agents"
  | "agentic-search"
  | "mhs-bridge"
  | "evidence-clip"
  | "governed-access"
  | "incident-loop"
  | "migration-factory"
  | "governed-research-agent"
  | "privacy-aware-agent"
  | "operations-platform"
  | "workflow-infrastructure"
  | "science-agent-pattern"
  | "defensive-remediation"
  | "verified-workflow-agent"
  | "specialized-stack"
  | "agent-approval-flow"
  | "task-matched-coding"
  | "agent-eval-loop"
  | "interactive-world-flow"
  | "grounded-briefing"
  | "chip-design-loop"
  | "working-system"
  | "agent-governance"
  | "media-inspection"
  | "object-edit-compare"
  | "task-router-check"
  | "speech-dual-path"
  | "semantic-ranking"
  | "confidence-tiers"
  | "offline-network-sim"
  | "voyager-eval"
  | "duplex-overlap"
  | "lyria-edit-loop"
  | "mhs-authorize"
  | "conjecture-evidence"
  | "open-weight-fit"
  | "cost-per-success"
  | "motion-control-loop"
  | "loop-depth"
  | "office-agent-gate"
  | "evidence-workflow"
  | "scene-memory"
  | "defensive-scope"
  | "proof-review"
  | "agent-oversight"
  | "sound-cue-sheet"
  | "world-turns";

export type StoryVisual =
  | {
      kind: "coded-diagram";
      diagram: CodedDiagramId;
      caption: string;
    }
  | {
      kind: "editorial-image";
      src: string;
      width: number;
      height: number;
      alt: string;
      caption: string;
      description: string;
    };

export type StorySource = {
  heading: string;
  body: string;
  /** Official/primary URLs for the story, rendered as links under the attribution. */
  links?: { label: string; href: string }[];
};

export type EditorialImageVisual = Extract<StoryVisual, { kind: "editorial-image" }>;

/**
 * A block of edition copy: one paragraph, or several rendered as separate
 * paragraphs. Inline `**bold**`, `*italic*` and `[label](https://…)` citation
 * links are accepted — see `components/ssk-ai/rich-text.tsx`.
 */
export type StoryCopy = string | string[];

/** Headings of the blocks inside a story; an edition can relabel any of them. */
export type StoryBlockLabels = {
  happened: string;
  new: string;
  matters: string;
  applications: string;
  example: string;
  takeaway: string;
};

/** One row of an edition's reading-list table; `storyId` links the row to its story. */
export type ReadingListRow = {
  storyId: string;
  development: string;
  /** "September 3" — the announcement date as the edition states it. */
  announced: string;
  question: string;
};

/**
 * A ready-made 1200×630 share card (Open Graph / LinkedIn / X). Made from the
 * edition cover by containing the whole cover inside the frame on a padded
 * background rather than cropping its headline or date — see
 * `scripts/make-social-card.mjs`.
 */
export type SocialImage = {
  src: string;
  width: 1200;
  height: 630;
  alt: string;
};

/** A dated follow-up inside a story — an availability or policy update to the development it leads with. */
export type StoryUpdate = {
  heading: string;
  body: StoryCopy;
};

/** A small data table inside "What happened?"; the first cell of each row is a row header. */
export type StoryTable = {
  columns: string[];
  rows: string[][];
  caption: string;
};

/**
 * A focused brief: a narrower development covered in a few paragraphs rather than a
 * full story. It has its own anchor so the reading list and calendar can point at it.
 */
export type EditionBrief = {
  id: string;
  /** "September 3" — the date as the edition states it. */
  date: string;
  /** ISO date of the brief's development; when set, the newsroom calendar lists the brief on that day. */
  isoDate?: string;
  title: string;
  /** Optional illustration, rendered between the brief's title and its body. */
  visual?: EditorialImageVisual;
  body: string[];
  source?: StorySource;
};

export type SskAiStory = {
  rank: number;
  id: string;
  /**
   * ISO date the story's event happened, which is what the newsroom calendar indexes
   * days by. It is not a new editorial claim: every story already states its own date
   * in `whatHappened` ("On August 11, 2026, NVIDIA announced..."), and this field
   * carries that same date in machine-readable form. Where a story spans days, use the
   * date of the development it leads with.
   */
  date: string;
  /** Further ISO dates of events the story covers; the newsroom calendar lists the story on each. */
  additionalDates?: string[];
  /** Heading of an article section that begins with this story, rendered above it. */
  sectionHeading?: string;
  headline: string;
  posterHeadline: string;
  status: string;
  type: string;
  /** Optional: a story without a buildability judgement does not mention it. */
  buildability?: string;
  buildabilityNote?: string;
  audienceTags: string[];
  whatHappened: string[];
  /** Optional table rendered after the "What happened?" paragraphs. */
  whatHappenedTable?: StoryTable;
  /** Dated follow-ups rendered after "What happened?" and before the analysis. */
  updates?: StoryUpdate[];
  /** Optional: an edition whose analysis lives under "Why it matters" leaves this out. */
  whatsActuallyNew?: string[];
  /** Optional in short-format editions, which carry only the update, an example and a take. */
  whyItMatters?: StoryCopy;
  /** Optional; when left out, the applications block is not rendered. */
  applications?: StoryApplication[];
  realWorldExample: StoryCopy;
  /** Optional: editions whose package has no per-story takeaway omit this block. */
  developerTakeaway?: StoryCopy;
  /** Optional; drawn as a three-step trace after the first block. */
  beforeChangeResult?: BeforeChangeResult;
  /** Optional: a systems-heavy story with no illustration to add carries no visual block. */
  visual?: StoryVisual;
  /**
   * Optional client-side interactive rendered directly after the story. Conceptual
   * or synthetic only: no network calls, no storage, no vendor data.
   */
  interactive?: EditionInteractive;
  /**
   * Optional interactive that explains the change itself, shown with the diagram before the
   * analysis. It may carry numbers the source reports, and then says whose they are.
   */
  lab?: EditionInteractive;
  /**
   * Optional full-width editorial image shown under the story header, in addition
   * to `visual` (then a coded diagram after the first block).
   */
  leadImage?: EditorialImageVisual;
  /**
   * Optional extra editorial image under the lead (for example an artistic
   * metaphor). Distinct from `visual`, which is usually a coded diagram.
   */
  supportingImage?: EditorialImageVisual;
  source: StorySource;
};

export type ProjectConcept = {
  slug: string;
  name: string;
  summary: string;
  featured: boolean;
  problem: string;
  fromThisIssue: string;
  howItWorks: string;
  who: string;
  whyUseful: string;
  difficulty: string;
  /** The smallest useful first version of the project. */
  firstDeliverable?: string;
};

export type FeaturedPipelineStage = {
  id: string;
  label: string;
  body: string;
};

export type SskAiIssuePoster = {
  brand: string;
  title: string;
  dateLabel: string;
  headlines: string[];
  theme: string;
};

/** One development card in a monthly capsule — deliberately lighter than a weekly story. */
export type MonthlyDevelopment = {
  name: string;
  whatHappened: string;
  whyItMatters: string;
  /** One plain-English sentence understandable without an AI background. Optional: an edition may use pictureThis / take / tryThis instead. */
  inSimpleWords?: string;
  /** Optional reader lane shown under the name, e.g. "TRY NOW", "BUILD / WATCH", "BIG BET". */
  lane?: string;
  /** Optional "Picture this" proposed example. */
  pictureThis?: string;
  /** Optional editorial take (SSK AI Hub analysis). */
  take?: string;
  /** Optional proposed "try this" suggestion; a proposal, not a test we ran. */
  tryThis?: string;
  /**
   * Deep link into the weekly edition that carries the full analysis — or, for a
   * development no weekly carried (e.g. announced after the last weekly window
   * closed), an absolute URL to its primary source.
   */
  read: { label: string; href: string };
};

/**
 * The month-in-review page content. A monthly edition is a visual, plain-language
 * recap of the month's weekly editions — the weeklies stay the technical record,
 * and every claim here must trace back to one of them or, where no weekly carried
 * the development, to a cited primary source.
 */
export type MonthlyCapsule = {
  /** Short intro paragraphs, plain language. */
  intro: string[];
  atAGlance: { value: string; label: string }[];
  /** The one-page visual snapshot of the developments; decorative, content lives in HTML. */
  capsule?: EditorialImageVisual;
  developments: MonthlyDevelopment[];
  bigPicture: { thesis: string; body: string };
  /** Optional: an edition without a watchlist renders no "what to watch" section. */
  watchlist?: { theme: string; note: string }[];
  /** Optional reader lanes legend, rendered under the intro. */
  lanes?: { label: string; text: string }[];
  /** Optional coded flow of steps, rendered under the intro as an ordered sequence. */
  flow?: { heading: string; steps: string[] };
  /** Optional "if you only read three" block. */
  readThree?: { heading: string; items: { audience: string; name: string; why: string }[] };
  /** Optional scorecard table of the month's picks. */
  scorecard?: { heading: string; rows: { category: string; pick: string; why: string }[] };
  /** Optional weekend experiments — proposals, never claimed results. */
  weekendTests?: { heading: string; items: { title: string; body: string }[] };
  /** Optional editorial point of view on what mattered less. */
  noise?: { heading: string; intro: string[]; points: string[]; closing: string };
  /** Optional late-month signal that did not displace the main selection. */
  lateSignal?: { heading: string; name: string; body: string[]; watch: string; source?: { label: string; href: string } };
  /** Optional reader question rendered as a labeled list — a comment prompt, never a voting form. */
  readerQuestion?: { heading: string; intro: string; options: { label: string; text: string }[]; after: string };
};

/** Where an edition sits in the Tech News publishing calendar. */
export type SskAiEdition = {
  kind: EditionKind;
  /** Sequential number within its kind — weekly No. 1, No. 2, ... */
  number: number;
  volume: number;
  /** Inclusive ISO dates of the coverage window this edition reports on. */
  periodStart: string;
  periodEnd: string;
  /** Masthead-ready label for the window, e.g. "August 6–12, 2026". */
  periodLabel: string;
};

/** One reader path in an edition's interactive Build-or-Skip Lab. */
export type BuildLabPath = {
  id: string;
  /** Tab label, e.g. "Student". */
  label: string;
  project: string;
  brief: string;
  /** Exactly three implementation steps. */
  steps: [string, string, string];
  metric: string;
};

/**
 * Optional seven-mission lab. Conceptual only:
 * no network calls, no storage, no vendor measurements.
 */
export type MissionLab = {
  id: string;
  eyebrow: string;
  heading: string;
  intro: string;
  note?: string;
};

/** Optional client-side "pick your path" project selector rendered after the stories. */
export type BuildLab = {
  id: string;
  eyebrow: string;
  heading: string;
  intro: string;
  paths: BuildLabPath[];
  challenge: string;
  checklist: { href: string; label: string; fileName: string };
};

/**
 * Shared frame for an in-article interactive: an eyebrow, a heading and an
 * optional note that says the content is conceptual or synthetic.
 */
type InteractiveFrame = {
  id: string;
  eyebrow: string;
  heading: string;
  intro?: string;
  /** Plain-language disclosure shown under the interactive (e.g. "Synthetic arithmetic, not vendor data"). */
  note?: string;
};

/** Pick a capability chip; the live region describes it and links to its story. */
export type DiscoveryMapInteractive = InteractiveFrame & {
  kind: "discovery-map";
  prompt: string;
  items: {
    label: string;
    storyId: string;
    detail: string;
    icon: "eye" | "layers" | "route" | "audio" | "search" | "microscope" | "network";
  }[];
};

/** Recolour one layer of a coded SVG scene; everything else stays fixed. */
export type LayerEditorInteractive = InteractiveFrame & {
  kind: "layer-editor";
  swatches: { label: string; color: string }[];
  initialStatus: string;
  changedStatus: string;
};

/** A slider over the share of tasks escalated from a small model to a large one. */
export type RouterSimulatorInteractive = InteractiveFrame & {
  kind: "router-simulator";
  tasks: number;
  smallCost: number;
  largeCost: number;
  defaultEscalationPercent: number;
};

/** One decision with a correct answer and feedback for every choice. */
export type DecisionCheckInteractive = InteractiveFrame & {
  kind: "decision-check";
  question: string;
  /** Optional fictional evidence card shown above the question ("case file"). */
  evidence?: { title: string; rows: { label: string; value: string }[] };
  options: { label: string; correct: boolean; feedback: string }[];
};

/**
 * Two or more bars on one scale, for a comparison a source reports. With several modes a
 * button switches the scale. The numbers are the source's, so `note` names it.
 */
export type ComparisonBarsInteractive = InteractiveFrame & {
  kind: "comparison-bars";
  modes: {
    label: string;
    /** What the bars measure, and which direction is better. */
    caption: string;
    /** The value a full bar stands for. */
    max: number;
    rows: { label: string; value: number; display: string; condition?: string }[];
  }[];
};

/** One shared representation, and what each task that reads it returns. */
export type SharedMemoryInteractive = InteractiveFrame & {
  kind: "shared-memory";
  prompt: string;
  /** What stays the same whichever task is chosen. */
  shared: { label: string; value: string }[];
  tasks: { label: string; detail: string }[];
};

export type EditionInteractive =
  | DiscoveryMapInteractive
  | LayerEditorInteractive
  | RouterSimulatorInteractive
  | DecisionCheckInteractive
  | ComparisonBarsInteractive
  | SharedMemoryInteractive;

/** Multiple-choice quiz with per-question answer reveal, score and restart. */
export type EditionQuiz = InteractiveFrame & {
  questions: {
    prompt: string;
    options: string[];
    /** Index into `options`. */
    answer: number;
    explanation: string;
    /** Story the question is drawn from, linked in the reveal. */
    storyId?: string;
  }[];
};

/** A client-only checklist (no storage) with a live completed count and reset. */
export type EditionChecklist = InteractiveFrame & {
  items: { id: string; audience: string; text: string }[];
};

/**
 * A Build-or-Skip experiment the reader runs themselves. The protocol is shown as
 * written; the result fields start empty and the verdict uses only the reader's
 * own numbers and threshold. Nothing here is a result SSK AI Hub has measured.
 */
export type EditionExperiment = InteractiveFrame & {
  protocol: string[];
  baselineLabel: string;
  candidateLabel: string;
  metricLabel: string;
  defaultThreshold: number;
  buildText: string;
  skipText: string;
};

/**
 * Cost per accepted result for two workflows on the same tasks. The fields start empty and
 * the sums use only the reader's own numbers. No accepted results means no answer, not zero.
 */
export type CostPerResultExperiment = InteractiveFrame & {
  kind: "cost-per-result";
  protocol: string[];
  workflows: [string, string];
  /** Size of the fixed task set, the most results either workflow can have accepted. */
  tasks: number;
};

export type SskAiIssue = {
  slug: string;
  edition: SskAiEdition;
  datePublished: string;
  /**
   * ISO 8601 date-time of the last substantive update to a published edition, for
   * `article:modified_time`, JSON-LD `dateModified` and the sitemap. Leave unset until
   * an edition is actually revised after publication; never backdate `datePublished`.
   */
  dateModified?: string;
  dateLabel: string;
  cardTitle: string;
  title: string;
  /**
   * On-page H1. When omitted, `title` is used. Editions that need a search-
   * oriented heading without changing archive cards or other pages set this.
   */
  heading?: string;
  seoTitle: string;
  seoDescription: string;
  theme: string;
  /** Optional editorial hero image for the edition, shown in the opening. */
  hero?: EditorialImageVisual;
  /** Optional pre-made share card; without it the generated text card is used. */
  socialImage?: SocialImage;
  /** Optional index table rendered after the stories, each row linking to its story. */
  readingList?: ReadingListRow[];
  /** Optional relabelling of the reading-list table's title and third column. */
  readingListLabels?: { title?: string; detail?: string };
  /** Optional relabelling of the story blocks, e.g. "Practical example — a proposed workflow". */
  storyLabels?: Partial<StoryBlockLabels>;
  /** Optional focused briefs, rendered after the stories and before the bigger picture. */
  briefs?: { heading: string; items: EditionBrief[] };
  /**
   * Present on monthly editions only: the month-in-review capsule content. When set,
   * the edition renders as the visual monthly recap instead of the weekly layout,
   * and the weekly-deep fields below are not used.
   */
  monthly?: MonthlyCapsule;
  opening?: string[];
  stories?: SskAiStory[];
  biggerPicture?: {
    heading: string;
    lede: string;
    sections: { title: string; body: string }[];
    watchNext: string;
  };
  projectsIntro?: string;
  projects?: ProjectConcept[];
  featuredProject?: {
    name: string;
    caption: string;
    /** Coded diagram drawn beside the featured project; defaults to "tiered-ops". */
    diagram?: CodedDiagramId;
    stages: FeaturedPipelineStage[];
  };
  poster: SskAiIssuePoster;
  linkedInPost?: string;
  generalSourceNote?: string;
  /**
   * When set to `"NewsArticle"`, the edition page emits NewsArticle JSON-LD
   * (author, publisher, cover image, dates) instead of the default Article
   * graph. Leave unset on editions that should keep the existing Article markup.
   */
  schemaType?: "NewsArticle";
  /** Visible heading above the clickable in-page story list. */
  tocHeading?: string;
  /**
   * A sentence with in-site links, rendered last in the text. String
   * parts are plain text; `{ href, label }` parts become internal links.
   */
  relatedReading?: Array<string | { href: string; label: string }>;
  /**
   * Short closing sections rendered after the stories and briefs — a weekend
   * exercise or a reader prompt. `options` renders as a labeled list; it is a
   * prompt for comments, never a voting form.
   */
  /** Optional interactive Build-or-Skip Lab rendered between the stories and the closing sections. */
  buildLab?: BuildLab;
  /** Optional interactive for the whole edition (e.g. a discovery map), rendered after the at-a-glance table; the opening links to it. */
  openingInteractive?: EditionInteractive;
  /** Optional seven-mission lab, rendered after the at-a-glance table; the opening links to it. */
  missionLab?: MissionLab;
  /** Optional reader-run Build-or-Skip experiment, rendered after the stories. */
  experiment?: EditionExperiment | CostPerResultExperiment;
  /** Optional client-only checklist, rendered after the experiment. */
  checklist?: EditionChecklist;
  /** Optional interactive quiz with answer reveal, rendered after the checklist and before the closing sections. */
  quiz?: EditionQuiz;
  closingSections?: {
    id: string;
    eyebrow?: string;
    heading: string;
    body: string[];
    options?: { label: string; text: string }[];
    after?: string[];
    /** Optional coded diagram rendered after the section body. */
    diagram?: { id: CodedDiagramId; caption: string };
  }[];
};

export type SskAiPublication = {
  name: string;
  tagline: string;
  path: string;
  seoTitle: string;
  seoDescription: string;
};

/** One of the hub's two folders: Tech Content or Tech News. */
export type SskAiSection = {
  id: "tech-content" | "tech-news";
  name: string;
  path: string;
  tagline: string;
  blurb: string;
  seoTitle: string;
  seoDescription: string;
};
