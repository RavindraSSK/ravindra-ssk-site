import { JOBS, MEDIA_MODELS, TEXT_MODELS, type MediaJob, type MediaModel, type TextJob, type TextModel } from "./data";

/**
 * AI Model Finder, the rules. Pure functions, no opinions about makers:
 *
 *   Lowest cost   the cheapest model at or above the job's minimum score
 *   Good balance  the cheapest model at or above the job's "strong enough" score
 *   Best quality  the highest score; on a tie, the cheaper one
 *
 * Costs are for the reader's own amount of work. Must-haves and the budget filter first. When
 * nothing fits the budget, the cheapest match is shown and the page says it is over.
 */

export const PRIORITIES = [
  { id: "balanced", label: "Good balance", hint: "Strong enough, at the lowest price" },
  { id: "cost", label: "Lowest cost", hint: "Good enough for the job" },
  { id: "quality", label: "Best quality", hint: "The highest score that fits" },
] as const;

export const AMOUNTS = [
  { id: "small", label: "Trying it out", requests: 300 },
  { id: "medium", label: "A small app", requests: 10_000 },
  { id: "large", label: "A busy app", requests: 300_000 },
] as const;

export const BUDGETS = [
  { id: "10", label: "Under $10", limit: 10 },
  { id: "100", label: "Up to $100", limit: 100 },
  { id: "1000", label: "Up to $1,000", limit: 1_000 },
  { id: "any", label: "No limit", limit: Infinity },
] as const;

export const NEEDS = [
  { id: "free", label: "A free tier to start with" },
  { id: "open", label: "Can run on my own servers", textOnly: true },
  { id: "long", label: "Prompts over 100,000 tokens", textOnly: true },
] as const;

export type PriorityId = (typeof PRIORITIES)[number]["id"];
export type AmountId = (typeof AMOUNTS)[number]["id"];
export type BudgetId = (typeof BUDGETS)[number]["id"];
export type NeedId = (typeof NEEDS)[number]["id"];

export type Answers = { job: string; priority: PriorityId; amount: AmountId; budget: BudgetId; needs: readonly NeedId[] };

export const DEFAULT_ANSWERS: Answers = { job: "coding", priority: "balanced", amount: "medium", budget: "any", needs: [] };

/** What "prompts over 100,000 tokens" is priced as. */
export const LONG_PROMPT = 150_000;

export type Workload = { requests: number; input: number; output: number };

export function monthlyCost(model: Pick<TextModel, "input" | "output" | "long">, { requests, input, output }: Workload) {
  const price = model.long && input > model.long.over ? model.long : model;
  return (requests * (input * price.input + output * price.output)) / 1e6;
}

export type TextPick = { model: TextModel; cost: number };
export type Suggestion = { kind: "save" | "up" | "maker"; model: TextModel; cost: number };

export type TextResult = {
  kind: "text";
  job: TextJob;
  workload: Workload;
  pick: TextPick;
  overBudget: boolean;
  /** Nothing that fits reaches the score the reader asked for. */
  belowBar: boolean;
  suggestions: Suggestion[];
  /** Easy requests to the cheaper model, the rest to the pick. */
  pair: { cheap: TextModel; share: number; cost: number } | null;
};

export type MediaResult = {
  kind: "media";
  job: MediaJob;
  units: number;
  pick: { model: MediaModel; cost: number };
  overBudget: boolean;
  others: { model: MediaModel; cost: number }[];
};

export type Result = TextResult | MediaResult | { kind: "none"; reason: string };

export const findJob = (id: string) => JOBS.find((job) => job.id === id) ?? JOBS[0];

export function workloadOf(job: TextJob, answers: Answers): Workload {
  const { requests } = AMOUNTS.find(({ id }) => id === answers.amount)!;
  const input = answers.needs.includes("long") ? Math.max(job.tokens.input, LONG_PROMPT) : job.tokens.input;
  return { requests, input, output: job.tokens.output };
}

const byCost = (a: TextPick, b: TextPick) => a.cost - b.cost || b.model.score.high - a.model.score.high;
const byScore = (a: TextPick, b: TextPick) => b.model.score.high - a.model.score.high || a.cost - b.cost;

/** Share of requests a cheaper model takes in the two-model suggestion. */
const EASY_SHARE = 0.8;

function recommendText(job: TextJob, answers: Answers): Result {
  const workload = workloadOf(job, answers);
  const limit = BUDGETS.find(({ id }) => id === answers.budget)!.limit;
  const usable = TEXT_MODELS.filter(
    (model) =>
      model.score.high >= job.bar.min &&
      (!answers.needs.includes("free") || model.free) &&
      (!answers.needs.includes("open") || model.open),
  )
    .map((model) => ({ model, cost: monthlyCost(model, workload) }))
    .sort(byCost);
  if (usable.length === 0) {
    return {
      kind: "none",
      reason: answers.needs.includes("free") && answers.needs.includes("open")
        ? "No model in this list has both a free API tier and weights you can run yourself. Drop one of the two."
        : "No model in this list matches all of these. Drop one must-have.",
    };
  }

  const affordable = usable.filter(({ cost }) => cost <= limit);
  const pool = affordable.length > 0 ? affordable : usable.slice(0, 1);
  const strong = pool.filter(({ model }) => model.score.high >= job.bar.strong);
  const pick =
    answers.priority === "quality" ? [...pool].sort(byScore)[0]
    : answers.priority === "cost" ? pool[0]
    : (strong[0] ?? [...pool].sort(byScore)[0]);

  const rest = usable.filter(({ model }) => model !== pick.model);
  const cheapest = rest.find(({ cost }) => cost < pick.cost);
  // The strongest model that saves at least 40%, not simply the cheapest one there is.
  const save = rest.filter(({ cost }) => cost <= pick.cost * 0.6).sort(byScore)[0] ?? cheapest;
  const up = rest.find(({ model }) => model.score.high > pick.model.score.high);
  const taken = new Set([save?.model, up?.model]);
  // The nearest score from someone else, so a reader is never tied to one maker.
  const maker = rest
    .filter(({ model }) => model.company !== pick.model.company && !taken.has(model))
    .sort(
      (a, b) =>
        Math.abs(a.model.score.high - pick.model.score.high) - Math.abs(b.model.score.high - pick.model.score.high) || a.cost - b.cost,
    )[0];
  const suggestions: Suggestion[] = [
    ...(save ? [{ kind: "save" as const, ...save }] : []),
    ...(up ? [{ kind: "up" as const, ...up }] : []),
    ...(maker ? [{ kind: "maker" as const, ...maker }] : []),
  ];

  return {
    kind: "text",
    job,
    workload,
    pick,
    overBudget: pick.cost > limit,
    belowBar: answers.priority === "balanced" && pick.model.score.high < job.bar.strong,
    suggestions,
    pair:
      cheapest && pick.model.score.high - cheapest.model.score.high >= 5 && cheapest.cost < pick.cost * 0.5
        ? { cheap: cheapest.model, share: EASY_SHARE, cost: cheapest.cost * EASY_SHARE + pick.cost * (1 - EASY_SHARE) }
        : null,
  };
}

function recommendMedia(job: MediaJob, answers: Answers): Result {
  const units = job.units[answers.amount];
  const limit = BUDGETS.find(({ id }) => id === answers.budget)!.limit;
  const ranked = job.order[answers.priority]
    .map((id) => MEDIA_MODELS.find((model) => model.id === id)!)
    .filter((model) => !answers.needs.includes("free") || model.free)
    .map((model) => ({ model, cost: model.unitPrice * units }));
  if (ranked.length === 0) {
    return { kind: "none", reason: `No ${job.label.toLowerCase()} model here has a free API tier. Drop that must-have to see the choices.` };
  }
  const pick = ranked.find(({ cost }) => cost <= limit) ?? [...ranked].sort((a, b) => a.cost - b.cost)[0];
  return { kind: "media", job, units, pick, overBudget: pick.cost > limit, others: ranked.filter((each) => each !== pick) };
}

export function recommend(answers: Answers): Result {
  const job = findJob(answers.job);
  return job.kind === "text" ? recommendText(job, answers) : recommendMedia(job, answers);
}

/* ------------------------------------------------ answers in the address */

const has = <T extends { id: string }>(list: readonly T[], id: string | null): id is T["id"] => list.some((each) => each.id === id);

/** "?job=chat&want=cost&use=small&budget=10&need=free" and back; anything unknown is ignored. */
export function readAnswers(search: string): Answers {
  const params = new URLSearchParams(search);
  const [job, want, use, budget] = ["job", "want", "use", "budget"].map((key) => params.get(key));
  return {
    job: has(JOBS, job) ? job : DEFAULT_ANSWERS.job,
    priority: has(PRIORITIES, want) ? want : DEFAULT_ANSWERS.priority,
    amount: has(AMOUNTS, use) ? use : DEFAULT_ANSWERS.amount,
    budget: has(BUDGETS, budget) ? budget : DEFAULT_ANSWERS.budget,
    needs: NEEDS.map(({ id }) => id).filter((id) => params.getAll("need").includes(id)),
  };
}

export function writeAnswers({ job, priority, amount, budget, needs }: Answers) {
  const params = new URLSearchParams({ job, want: priority, use: amount, budget });
  needs.forEach((need) => params.append("need", need));
  return `?${params}`;
}

export function usd(value: number) {
  if (value > 0 && value < 0.01) return "less than $0.01";
  const digits = value >= 100 ? 0 : 2;
  return value.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** A price per million tokens: "$4", "$1.50", "$0.105". */
export const rate = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 3 })}`;
