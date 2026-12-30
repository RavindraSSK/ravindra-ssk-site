"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";

import { CHANGES, JOBS, TEXT_MODELS, type Change, type TextModel } from "@/lib/ssk-ai/finder/data";
import {
  AMOUNTS,
  BUDGETS,
  NEEDS,
  PRIORITIES,
  findJob,
  compareTrials,
  selfHostingCost,
  monthlyCost,
  rate,
  readAnswers,
  recommend,
  usd,
  workloadOf,
  writeAnswers,
  type Answers,
  type MediaResult,
  type SelfHostedResult,
  type Suggestion,
  type TextResult,
  type Workload,
} from "@/lib/ssk-ai/finder/recommend";
import { formatLongDate } from "@/lib/ssk-ai/schedule";

/* The answers live in the address, so a result can be shared and the back button works. */

const EVENT = "ssk-finder";
const subscribe = (notify: () => void) => {
  window.addEventListener("popstate", notify);
  window.addEventListener(EVENT, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(EVENT, notify);
  };
};
const search = () => window.location.search;
const noSearch = () => "";

function useAnswers() {
  const query = useSyncExternalStore(subscribe, search, noSearch);
  const answers = useMemo(() => readAnswers(query), [query]);
  const change = (changes: Partial<Answers>) => {
    window.history.replaceState(window.history.state, "", writeAnswers({ ...answers, ...changes }) + window.location.hash);
    window.dispatchEvent(new Event(EVENT));
  };
  return { answers, change };
}

/** A link to the finder from the site's own search changes the address without an event. */
function AddressWatch() {
  const params = useSearchParams();
  useEffect(() => {
    window.dispatchEvent(new Event(EVENT));
  }, [params]);
  return null;
}

const count = (value: number) => value.toLocaleString("en-US");

function Choices({ legend, name, options, value, onChange }: {
  legend: string;
  name: string;
  options: readonly { id: string; label: string; hint?: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset className="finder-ask">
      <legend>{legend}</legend>
      <div className="finder-ask__options" data-count={options.length}>
        {options.map(({ id, label, hint }) => (
          <label className="finder-option" key={id}>
            <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} />
            <span>
              {label}
              {hint ? <small>{hint}</small> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Source({ href, label }: { href: string; label: string }) {
  return (
    <a className="finder-source" href={href} target="_blank" rel="noopener noreferrer">
      {label} <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}

function CopyLink() {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  return (
    <>
      <button
        type="button"
        className="finder-link"
        onClick={() => {
          navigator.clipboard.writeText(window.location.href).then(
            () => setState("done"),
            () => setState("failed"),
          );
        }}
      >
        {state === "done" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} Copy link to this result
      </button>
      <span className="finder-link__status" role="status">
        {state === "done" ? "Link copied." : state === "failed" ? "Copy the address from your browser bar." : ""}
      </span>
    </>
  );
}

const priceOf = ({ input, output }: Pick<TextModel, "input" | "output">) => `${rate(input)} in, ${rate(output)} out`;

/** Why the rules led here. It has to stay true for every combination of answers. */
function reason({ job, pick, belowBar, overBudget, only }: TextResult, { priority, needs }: Answers) {
  const { min, strong } = job.bar;
  if (only && needs.includes("free")) return "It is the only text model in this list with a free API tier, so your other answers do not change the pick.";
  if (overBudget) return "Nothing that matches your answers fits the budget, so this is the match with the lowest price.";
  if (priority === "quality") {
    return `It has the highest independent score of the models that fit your answers.${
      pick.model.score.high >= strong + 15 ? ` Our screening threshold is ${strong}, so look at the cheaper choice below too.` : ""
    }`;
  }
  if (priority === "cost") {
    return `It has the lowest price of the matches with a score of ${min} or more, our minimum general-score threshold.${
      belowBar ? ` It is below ${strong}, our higher general-score threshold, so test it on your hardest cases.` : ""
    }`;
  }
  return belowBar
    ? `Nothing that fits your answers reaches ${strong}, our higher general-score threshold for this job. This is the highest score that fits.`
    : `It has the lowest price of the matches with a score of ${strong} or more, our higher general-score threshold.`;
}

function suggestionText({ kind, model, cost }: Suggestion, { pick, job }: TextResult) {
  const points = Math.abs(model.score.high - pick.model.score.high);
  const less = pick.cost > 0 ? Math.round((1 - cost / pick.cost) * 100) : 0;
  const score = points === 0 ? "the same score" : `${points} ${points === 1 ? "point" : "points"} ${model.score.high > pick.model.score.high ? "higher" : "lower"}`;
  const difference = Math.abs(cost - pick.cost) < 0.005 ? "at the same price" : cost > pick.cost ? `for ${usd(cost - pick.cost)} more a month` : `for ${usd(pick.cost - cost)} less a month`;
  if (kind === "save") {
    return `${less}% cheaper for this work, ${score}. ${
      model.score.high >= job.bar.strong ? "Still meets our higher general-score screen." : "Below our higher general-score screen; test on your own tasks."
    }`;
  }
  if (kind === "up") return `${score}, ${difference}. Try it if the first pick makes mistakes you notice.`;
  if (kind === "think") {
    return `${score}, ${difference} at list price. But at its heaviest setting a hard test task cost ${usd(model.taskCost.high)}, against ${usd(pick.model.taskCost.high)} for ${pick.model.name}.`;
  }
  return `From ${model.company}, ${score}, ${difference}. A second maker keeps you running if one is down or changes its prices.`;
}

const SUGGESTION_LABEL: Record<Suggestion["kind"], string> = {
  save: "To spend less",
  think: "If you use heavy thinking",
  up: "For a stronger answer",
  maker: "From another maker",
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function TextAnswer({ result, answers }: { result: TextResult; answers: Answers }) {
  const { pick, job, workload, pair, suggestions } = result;
  const { model } = pick;
  const steep = model.taskCost.high / model.taskCost.low;
  return (
    <>
      <div className="finder-pick hub-field">
        <p className="finder-pick__kicker">Provisional match for {job.label.toLowerCase()}</p>
        <h3 className="finder-pick__name">{model.name}</h3>
        <p className="finder-pick__company">
          {model.company}, released {model.released}
        </p>
        <p className="finder-pick__brief">{model.brief}</p>
        <dl className="finder-facts">
          <div>
            <dt>Hosted API estimate</dt>
            <dd>{usd(pick.cost)}</dd>
            <dd>a month, before thinking</dd>
          </div>
          <div>
            <dt>General score</dt>
            <dd>{model.score.high}</dd>
            <dd>{model.score.low < model.score.high ? `with heavy thinking, ${model.score.low} with light` : "at its one tested setting"}</dd>
          </div>
          <div>
            <dt>One hard test task</dt>
            <dd>{usd(model.taskCost.high)}</dd>
            <dd>{steep > 1.5 ? `with heavy thinking, ${usd(model.taskCost.low)} with light` : "at any setting"}</dd>
          </div>
          <div>
            <dt>Price per 1M tokens</dt>
            <dd>{rate(model.input)}</dd>
            <dd>in, {rate(model.output)} out</dd>
          </div>
        </dl>
        {result.overBudget ? (
          <p className="finder-pick__alert">
            <strong>Over your budget.</strong> Send fewer requests or shorten the prompts.
            {result.withoutNeeds
              ? ` Without the must-haves, ${result.withoutNeeds.model.name} would do this for ${usd(result.withoutNeeds.cost)} a month.`
              : ""}
          </p>
        ) : null}
        <h4>Why this one</h4>
        <p>{reason(result, answers)} This is a general benchmark and editorial screening threshold, not a measured result for {job.label.toLowerCase()}.</p>
        {answers.needs.includes("free") ? <p>Paid API list-price estimate; free-tier quotas and restrictions are not included. Check the provider before using it.</p> : null}
        <p><Link href="#task-evidence">Compare models on your own task tests</Link> before committing.</p>
        <details className="finder-depth">
          <summary>Read it in depth</summary>
          <dl>
            <dt>What it is good at</dt>
            <dd>{model.goodAt}</dd>
            <dt>Watch out for</dt>
            <dd>{model.watch}</dd>
            <dt>What thinking does to the bill</dt>
            <dd>
              {steep > 1.5
                ? `Its score runs from ${model.score.low} with light thinking to ${model.score.high} with heavy thinking. The same test task cost from ${usd(model.taskCost.low)} to ${usd(model.taskCost.high)}. ${
                    model.score.low < job.bar.min
                      ? "Light thinking is below what we accept for this job, so start in the middle and test."
                      : "Start light, and turn it up only where answers fail."
                  }`
                : `One test task cost about ${usd(model.taskCost.high)}, whatever the setting, so the token price tells you most of the story.`}
            </dd>
            <dt>How we worked out your bill</dt>
            <dd>
              {count(workload.requests)} requests a month, each with about {count(workload.input)} tokens in and {count(workload.output)} out.
              {model.long
                ? ` Prompts over ${count(model.long.over)} tokens cost ${priceOf(model.long)} per million${workload.input > model.long.over ? ", and that price is used here" : ""}.`
                : " The price is the same for long prompts."}{" "}
              Thinking is not included. It counts as output, so a heavy setting can cost several times more.
            </dd>
            <dt>Test it in 15 minutes</dt>
            <dd>{job.test}</dd>
            {model.supportedUntil ? (
              <>
                <dt>How long it will be around</dt>
                <dd>{model.company} says it will not retire it before {model.supportedUntil}.</dd>
              </>
            ) : null}
            <dt>Name to use in code</dt>
            <dd>
              <code>{model.apiId}</code>
            </dd>
          </dl>
        </details>
        <p className="finder-pick__links">
          <Source {...model.source} />
          <CopyLink key={writeAnswers(answers)} />
        </p>
      </div>

      {suggestions.length > 0 ? (
        <section className="finder-more" aria-labelledby="finder-more-title">
          <h3 id="finder-more-title">Also worth a look</h3>
          <ul className="list-reset">
            {suggestions.map((suggestion) => (
              <li key={suggestion.kind}>
                <p className="finder-more__label">{SUGGESTION_LABEL[suggestion.kind]}</p>
                <p className="finder-more__name">
                  {suggestion.model.name} <span>{usd(suggestion.cost)} a month</span>
                </p>
                <p>
                  {capital(suggestionText(suggestion, result))}
                  {suggestion.overBudget && !result.overBudget ? <strong> Over your budget.</strong> : null}
                </p>
              </li>
            ))}
            {pair ? (
              <li>
                <p className="finder-more__label">Use two models together</p>
                <p className="finder-more__name">
                  {pair.cheap.name} + {model.name} <span>{usd(pair.cost)} a month</span>
                </p>
                <p>
                  Send the easy {Math.round(pair.share * 100)}% to {pair.cheap.name} and the rest to {model.name}. That is {usd(pick.cost - pair.cost)} less a month, if your easy share is that large. Measure it first.
                </p>
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function MediaAnswer({ result, answers }: { result: MediaResult; answers: Answers }) {
  const { job, pick, units, others, passed } = result;
  const { model } = pick;
  return (
    <>
      <div className="finder-pick hub-field">
        <p className="finder-pick__kicker">Best match for {job.label.toLowerCase()}</p>
        <h3 className="finder-pick__name">{model.name}</h3>
        <p className="finder-pick__company">
          {model.company}, released {model.released}
        </p>
        <p className="finder-pick__brief">{model.brief}</p>
        <dl className="finder-facts">
          <div>
            <dt>Your bill</dt>
            <dd>{usd(pick.cost)}</dd>
            <dd>a month, estimated</dd>
          </div>
          <div>
            <dt>For</dt>
            <dd>{count(units)}</dd>
            <dd>{job.unit}s a month</dd>
          </div>
        </dl>
        {result.overBudget ? (
          <p className="finder-pick__alert">
            <strong>Over your budget.</strong> No match makes this much for less.
          </p>
        ) : null}
        <h4>Why this one</h4>
        <p>
          {passed
            ? `${passed.model.name} would come first, but it ${passed.reason === "free" ? "has no free API tier" : "is over your budget"}. ${
                result.overBudget ? "This is the match with the lowest price." : "This is the next choice that fits."
              }`
            : job.basis[answers.priority]}
        </p>
        <details className="finder-depth">
          <summary>Read it in depth</summary>
          <dl>
            <dt>What it is good at</dt>
            <dd>{model.goodAt}</dd>
            <dt>Watch out for</dt>
            <dd>{model.watch}</dd>
            <dt>Price</dt>
            <dd>{model.priceNote}.</dd>
            <dt>Test it in 15 minutes</dt>
            <dd>{job.test}</dd>
          </dl>
        </details>
        <p className="finder-pick__links">
          <Source {...model.source} />
          <CopyLink key={writeAnswers(answers)} />
        </p>
      </div>
      {others.length > 0 ? (
        <section className="finder-more" aria-labelledby="finder-more-title">
          <h3 id="finder-more-title">Also worth a look</h3>
          <ul className="list-reset">
            {others.map(({ model: other, cost, overBudget }) => (
              <li key={other.id}>
                <p className="finder-more__label">{other.company}</p>
                <p className="finder-more__name">
                  {other.name} <span>{usd(cost)} a month</span>
                </p>
                <p>
                  {other.brief}
                  {overBudget && !result.overBudget ? <strong> Over your budget.</strong> : null}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function SelfHostedAnswer({ result, answers }: { result: SelfHostedResult; answers: Answers }) {
  const id = useId();
  const [values, setValues] = useState(["", "", "", ""]);
  const fields = [
    { label: "Number of GPUs", min: 1, max: undefined, step: 1 },
    { label: "USD per GPU-hour", min: 0, max: undefined, step: "any" },
    { label: "Billed hours per GPU this month", min: 0, max: 744, step: "any" },
    { label: "Other monthly costs (USD)", min: 0, max: undefined, step: "any" },
  ] as const;
  const supplied = values.every((v) => v.trim() !== "");
  const total = supplied ? selfHostingCost(Number(values[0]), Number(values[1]), Number(values[2]), Number(values[3])) : null;
  return (
    <div className="finder-pick hub-field">
      <p className="finder-pick__kicker">Self-hosted shortlist</p>
      <h3 className="finder-pick__name">Estimate infrastructure separately</h3>
      <p>These open-weight candidates meet the general screening threshold. Ordered by general score, not GPU cost or proven task quality. Verify license, GPU memory, quantization and throughput for your deployment.</p>
      <ul>
        {result.candidates.map((model) => <li key={model.id}><strong>{model.name}</strong> — general score {model.score.high}. {model.watch} <Source {...model.source} /></li>)}
      </ul>
      <p>Requested workload: {count(result.workload.requests)} requests per month. The actual hardware, throughput, utilization and deployment topology determine the cost. A hosted API token rate cannot establish your self-host budget.</p>
      <fieldset className="finder-bill__fields">
        <legend>Estimate a candidate using your own infrastructure quote (not saved or shared)</legend>
        {fields.map((field, i) => (
          <div className="finder-field" key={field.label}>
            <label htmlFor={id + i}>{field.label}</label>
            <input id={id + i} type="number" min={field.min} max={field.max} step={field.step} value={values[i]} onChange={(event) => setValues((old) => old.map((v, index) => index === i ? event.target.value : v))} />
          </div>
        ))}
      </fieldset>
      <p>Include CPU, storage, networking, electricity or hardware amortization in other costs as applicable. Use actual billed GPU hours, not utilization alone. This estimates cost, not capacity to serve the workload.</p>
      <p role="status">{total === null ? (supplied ? "Enter valid nonnegative values, an integer GPU count and at most 744 hours." : "Enter all four values to estimate monthly cost.") : <>Estimated infrastructure cost: <strong>{usd(total)}</strong> per month. {Number.isFinite(result.budget) ? (total > result.budget ? "Over your selected budget." : "Within your selected budget, before omitted costs.") : ""}</>}</p>
      <p>Confirm task success and cost per successful task in the <Link href="#task-evidence">task comparison</Link>.</p>
      <CopyLink key={writeAnswers(answers)} />
    </div>
  );
}

export function ModelFinder() {
  const { answers, change } = useAnswers();
  const job = findJob(answers.job);
  const result = recommend(answers);
  const amounts = AMOUNTS.map(({ id, label, requests }) => ({
    id,
    label,
    hint: job.kind === "text" ? `${count(requests)} requests a month` : `${count(job.units[id])} ${job.unit}s a month`,
  }));
  const needs = NEEDS.filter((need) => job.kind === "text" || !("textOnly" in need));
  const over = (result.kind === "text" || result.kind === "media") && result.overBudget;
  const spoken =
    result.kind === "none"
      ? result.reason
      : result.kind === "selfhost" ? "Self-hosted shortlist. Infrastructure costs need your own inputs."
      : `Provisional match: ${result.pick.model.name}, about ${usd(result.pick.cost)} a month${over ? ", which is over your budget" : ""}.`;
  const wants =
    job.kind === "text" ? PRIORITIES : PRIORITIES.map((each) => ({ ...each, hint: { balanced: "Useful, at a fair price", cost: "The lowest price", quality: "Price comes second" }[each.id] }));

  return (
    <div className="finder">
      <Suspense>
        <AddressWatch />
      </Suspense>
      <form className="finder__ask" onSubmit={(event) => event.preventDefault()} aria-label="Your answers">
        <Choices legend="What is the job?" name="job" options={JOBS} value={answers.job} onChange={(id) => change({ job: id, needs: findJob(id).kind === "media" ? answers.needs.filter((need) => need === "free") : answers.needs })} />
        <Choices
          legend="What matters most?"
          name="want"
          options={wants}
          value={answers.priority}
          onChange={(id) => change({ priority: id as Answers["priority"] })}
        />
        <Choices
          legend="How much will you use it?"
          name="use"
          options={amounts}
          value={answers.amount}
          onChange={(id) => change({ amount: id as Answers["amount"] })}
        />
        <Choices
          legend="What can you spend a month?"
          name="budget"
          options={BUDGETS}
          value={answers.budget}
          onChange={(id) => change({ budget: id as Answers["budget"] })}
        />
        <fieldset className="finder-ask">
          <legend>Any must-haves?</legend>
          <div className="finder-ask__options">
            {needs.map(({ id, label }) => (
              <label className="finder-option" key={id}>
                <input
                  type="checkbox"
                  checked={answers.needs.includes(id)}
                  onChange={(event) =>
                    change({ needs: event.target.checked ? [...answers.needs, id] : answers.needs.filter((need) => need !== id) })
                  }
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {/* On a phone the answer is below the questions, so the match stays in view while choosing. */}
        <Link className="finder-now" href="#your-match">
          <span>{result.kind === "none" ? "No match for all of that" : result.kind === "selfhost" ? "Self-hosted shortlist" : result.pick.model.name}</span>
          <span>{result.kind === "none" || result.kind === "selfhost" ? "See why" : `${usd(result.pick.cost)} a month${over ? ", over budget" : ""}. See why`}</span>
        </Link>
      </form>

      <div className="finder__answer" id="your-match">
        <p className="sr-only" role="status">
          {spoken}
        </p>
        {result.kind === "none" ? (
          <div className="finder-pick hub-field">
            <p className="finder-pick__kicker">No match</p>
            <h3 className="finder-pick__name">Nothing fits all of that</h3>
            <p className="finder-pick__brief">{result.reason}</p>
            <button className="finder-link" type="button" onClick={() => change({ needs: [] })}>Clear must-haves</button>
          </div>
        ) : result.kind === "selfhost" ? (
          <SelfHostedAnswer result={result} answers={answers} />
        ) : result.kind === "text" ? (
          <TextAnswer key={result.pick.model.id} result={result} answers={answers} />
        ) : (
          <MediaAnswer key={result.pick.model.id} result={result} answers={answers} />
        )}
      </div>
    </div>
  );
}

export function TaskEvidence() {
  const { answers } = useAnswers();
  return <TaskEvidenceForm key={answers.job + ":" + answers.needs.join(",")} answers={answers} />;
}

function TaskEvidenceForm({ answers }: { answers: Answers }) {
  const job = findJob(answers.job);
  const id = useId();
  const [values, setValues] = useState({ attempts: "", target: "80", aName: "", aSuccess: "", aCost: "", bName: "", bSuccess: "", bCost: "" });
  const fields = [
    { key: "attempts", label: "Same number of tasks per model", max: undefined },
    { key: "target", label: "Minimum success rate (%)", max: 100 },
    { key: "aSuccess", label: "Model A successful tasks", max: undefined },
    { key: "aCost", label: "Model A total test cost (USD)", max: undefined },
    { key: "bSuccess", label: "Model B successful tasks", max: undefined },
    { key: "bCost", label: "Model B total test cost (USD)", max: undefined },
  ] as const;
  const models = TEXT_MODELS.filter((model) => !answers.needs.includes("open") || model.open);
  const supplied = fields.every(({ key }) => values[key].trim() !== "") && models.some((m) => m.id === values.aName) && models.some((m) => m.id === values.bName) && values.aName !== values.bName;
  const comparison = supplied ? compareTrials(
    { attempts: Number(values.attempts), successes: Number(values.aSuccess), cost: Number(values.aCost) },
    { attempts: Number(values.attempts), successes: Number(values.bSuccess), cost: Number(values.bCost) },
    answers.priority, Number(values.target) / 100,
  ) : null;
  if (job.kind !== "text") return <p>Task-level text comparison is available when a text job is selected. For media, use the test suggested above.</p>;
  return (
    <div className="finder-method">
      <div>
        <h3>Test {job.label.toLowerCase()} on the same examples</h3>
        <p>{job.test} Freeze test cases, success criteria, model settings and retry policy before testing both models. Count each task once, after the same retry policy; include all calls, thinking, retries and tool charges in total cost.</p>
        <p>Enter your measured results below. Nothing is prefilled as measured data. Quality ranks by success rate, then cost per success; cost and balance rank by cost per success among models meeting your chosen success threshold. Results apply only to this test set; the inputs stay on this page and are not included in shared links.</p>
      </div>
      <div className="finder-bill__fields">
        {(["aName", "bName"] as const).map((key, i) => <div className="finder-field" key={key}>
          <label htmlFor={id + key}>Model {i === 0 ? "A" : "B"}</label>
          <select id={id + key} value={values[key]} onChange={(event) => setValues((old) => ({ ...old, [key]: event.target.value }))}>
            <option value="">Choose a model</option>
            {models.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}
          </select>
        </div>)}
        {fields.map(({ key, label, max }) => <div className="finder-field" key={key}>
          <label htmlFor={id + key}>{label}</label>
          <input id={id + key} type="number" min={0} max={max} step={key.endsWith("Cost") || key === "target" ? "any" : 1} value={values[key]} onChange={(event) => setValues((old) => ({ ...old, [key]: event.target.value }))} />
        </div>)}
        <div role="status">
          {comparison ? <>
            <p>Model A: {(comparison.a.rate * 100).toFixed(1)}% success; {comparison.a.costPerSuccess === null ? "no successful tasks" : usd(comparison.a.costPerSuccess) + " per success"}.</p>
            <p>Model B: {(comparison.b.rate * 100).toFixed(1)}% success; {comparison.b.costPerSuccess === null ? "no successful tasks" : usd(comparison.b.costPerSuccess) + " per success"}.</p>
            <p><strong>{comparison.winner === "neither" ? "Neither meets the criteria." : comparison.winner === "tie" ? "Tie on these results." : "Model " + comparison.winner + " leads on this test set."}</strong> Repeat on a larger held-out test set before selecting a production model.</p>
          </> : <p>{supplied ? "Check that task counts are integers, successes do not exceed attempts, and costs are nonnegative." : "Choose two different models and enter your measured results."}</p>}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------- the bill calculator */

/** English text runs at about three words for every four tokens. */
const WORDS_PER_TOKEN = 0.75;
const LIMITS = { requests: 100_000_000, input: 1_000_000, output: 100_000 } as const;
const FIELDS = [
  { key: "requests", label: "Requests a month" },
  { key: "input", label: "Words you send each time" },
  { key: "output", label: "Words you get back" },
] as const;

type Typed = Record<(typeof FIELDS)[number]["key"], string>;

function problem(value: string, max: number) {
  const number = Number(value);
  if (value.trim() === "" || !Number.isFinite(number)) return "Type a number.";
  if (number < 0) return "Use zero or more.";
  return number > max ? `Use ${count(max)} or less.` : null;
}

export function BillCalculator() {
  const { answers } = useAnswers();
  const id = useId();
  // Until the reader types, the numbers follow the answers above.
  const [typed, setTyped] = useState<Typed | null>(null);
  const job = findJob(answers.job);
  const base = workloadOf(job.kind === "text" ? job : (JOBS[0] as Extract<(typeof JOBS)[number], { kind: "text" }>), answers);
  const shown: Typed = typed ?? {
    requests: String(base.requests),
    input: String(Math.round(base.input * WORDS_PER_TOKEN)),
    output: String(Math.round(base.output * WORDS_PER_TOKEN)),
  };
  const problems = Object.fromEntries(FIELDS.map(({ key }) => [key, problem(shown[key], LIMITS[key])]));
  const valid = FIELDS.every(({ key }) => !problems[key]);
  const workload: Workload = {
    requests: Number(shown.requests),
    input: Number(shown.input) / WORDS_PER_TOKEN,
    output: Number(shown.output) / WORDS_PER_TOKEN,
  };
  const rows = valid
    ? TEXT_MODELS.map((model) => ({ model, cost: monthlyCost(model, workload) })).sort((a, b) => a.cost - b.cost || b.model.score.high - a.model.score.high)
    : [];
  const top = rows.at(-1)?.cost ?? 0;

  return (
    <div className="finder-bill">
      {answers.needs.includes("open") ? <p className="finder-bill__note">Hosted API comparison only, not the self-hosted GPU bill. Use the infrastructure estimate above for self-hosting.</p> : null}
      <div className="finder-bill__fields">
        {FIELDS.map(({ key, label }) => (
          <div className="finder-field" key={key}>
            <label htmlFor={`${id}-${key}`}>{label}</label>
            <input
              id={`${id}-${key}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={LIMITS[key]}
              value={shown[key]}
              aria-invalid={problems[key] ? true : undefined}
              aria-describedby={problems[key] ? `${id}-${key}-problem` : undefined}
              onChange={(event) => setTyped({ ...shown, [key]: event.target.value })}
            />
            {problems[key] ? (
              <strong id={`${id}-${key}-problem`} role="alert">
                {problems[key]}
              </strong>
            ) : null}
          </div>
        ))}
        {typed ? (
          <button type="button" className="hub-button hub-button--quiet" onClick={() => setTyped(null)}>
            Use my answers again
          </button>
        ) : null}
      </div>
      {valid ? (
        <>
          {job.kind === "media" && !typed ? (
            <p className="finder-bill__note">These are text models, so the numbers start from a coding example.</p>
          ) : null}
          {/* Quiet until the reader types here; the answer above has its own announcement. */}
          <p className="sr-only" role={typed ? "status" : undefined}>
            From {usd(rows[0].cost)} a month with {rows[0].model.name} to {usd(top)} with {rows.at(-1)!.model.name}.
          </p>
          <ol className="finder-bars list-reset">
            {rows.map(({ model, cost }) => (
              <li key={model.id}>
                <span className="finder-bars__name">{model.name}</span>
                <span className="finder-bars__cost">{usd(cost)}</span>
                <span className="finder-bars__bar" aria-hidden="true">
                  <span style={{ transform: `scaleX(${top > 0 ? cost / top : 0})` }} />
                </span>
                {model.long && workload.input > model.long.over ? <small>Long-prompt price</small> : null}
              </li>
            ))}
          </ol>
        </>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------- will something I use stop? */

const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
const never = () => () => {};
/** The reader's own calendar day; null while the page is still the built one. */
const useToday = () =>
  useSyncExternalStore(
    never,
    () => {
      const now = new Date();
      return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
    },
    () => null,
  );

const KIND: Record<Change["kind"], [ahead: string, past: string]> = {
  shutdown: ["Stops working", "Stopped working"],
  earliest: ["Could stop from this day", "May have stopped"],
  price: ["Price goes up", "Price went up"],
  reroute: ["Will be replaced for you", "Replaced for you"],
};

function countdown(iso: string, today: number) {
  const days = dayNumber(iso) - today;
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  return days > 0 ? `in ${count(days)} days` : `${count(-days)} ${days === -1 ? "day" : "days"} ago`;
}

export function ChangeChecker() {
  const id = useId();
  const [query, setQuery] = useState("");
  const today = useToday();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const isPast = ({ date }: Change) => today !== null && dayNumber(date) < today;
  const matches = CHANGES.filter(({ name, ids }) => words.every((word) => `${name} ${ids}`.toLowerCase().includes(word)));
  // What is still ahead comes first; what already happened follows, newest first.
  const found = [...matches.filter((change) => !isPast(change)), ...matches.filter(isPast).reverse()];

  return (
    <div className="finder-changes">
      <div className="finder-field">
        <label htmlFor={id}>Search for a model you use</label>
        <input id={id} type="search" value={query} placeholder="gpt-4o, whisper, opus 4.5" onChange={(event) => setQuery(event.target.value)} />
      </div>
      <p className="finder-changes__count" role="status">
        {words.length === 0
          ? `${CHANGES.length} dated changes`
          : found.length > 0
            ? `${found.length} of ${CHANGES.length} match`
            : "No dated change here for that name. It is still worth checking the maker's own page, linked under Sources."}
      </p>
      <ol className="list-reset">
        {found.map((change) => {
          const past = isPast(change);
          return (
            <li key={change.date + change.name} data-past={past ? "" : undefined}>
              <p className="finder-changes__date">
                <time dateTime={change.date}>{formatLongDate(change.date)}</time>
                {today !== null ? <span>{countdown(change.date, today)}</span> : null}
              </p>
              <div>
                <h3>{change.name}</h3>
                <p>
                  <strong>{KIND[change.kind][past ? 1 : 0]}.</strong> {change.what}
                </p>
                <p>
                  <strong>What to do:</strong> {change.action}
                </p>
                <Source {...change.source} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

