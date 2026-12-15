"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import type {
  DecisionCheckInteractive,
  DiscoveryMapInteractive,
  EditionChecklist,
  EditionExperiment,
  EditionInteractive,
  EditionQuiz,
  LayerEditorInteractive,
  RouterSimulatorInteractive,
} from "@/lib/ssk-ai/types";

/**
 * In-article interactives for Tech News editions (first used by Weekly No. 18,
 * December 8–14, 2026; ported from that package's standalone `interactive-lab.html`).
 *
 * Ground rules, shared by every block here:
 * - Fully client-side. No network calls, no storage, no analytics events.
 * - Native buttons, checkboxes and range inputs, so Tab / Enter / Space / arrow keys
 *   work without custom key handling; state is announced through polite live regions
 *   and never conveyed by colour alone.
 * - Every number is synthetic or typed by the reader; nothing is vendor data.
 * - Motion is transform/opacity only (≤200 ms) and off under prefers-reduced-motion.
 */

type HeadingLevel = 2 | 3;

function Frame({
  id,
  eyebrow,
  heading,
  intro,
  note,
  level,
  children,
}: {
  id: string;
  eyebrow: string;
  heading: string;
  intro?: string;
  note?: string;
  level: HeadingLevel;
  children: ReactNode;
}) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <section className="ssk-ix" id={id} aria-labelledby={`${id}-title`}>
      <span className="ssk-ix__eyebrow">{eyebrow}</span>
      <Heading id={`${id}-title`} className="ssk-ix__title">
        {heading}
      </Heading>
      {intro ? <p className="ssk-ix__intro">{intro}</p> : null}
      {children}
      {note ? <p className="ssk-ix__note">{note}</p> : null}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 01 · Discovery map                                                  */
/* ------------------------------------------------------------------ */

function DiscoveryMap({ block, level }: { block: DiscoveryMapInteractive; level: HeadingLevel }) {
  const [selected, setSelected] = useState<number | null>(null);
  const item = selected === null ? null : block.items[selected];

  return (
    <Frame {...block} level={level}>
      <div className="ssk-ix__chips" role="group" aria-label={block.prompt}>
        {block.items.map((entry, index) => (
          <button
            key={entry.storyId}
            type="button"
            className="ssk-ix__chip"
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div className="ssk-ix__output" aria-live="polite">
        {item ? (
          <p>
            <strong>{item.label}:</strong> {item.detail}{" "}
            <a className="inline-link" href={`#${item.storyId}`}>
              Read the story <span aria-hidden="true">↓</span>
            </a>
          </p>
        ) : (
          <p>{block.prompt}</p>
        )}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 02 · Layer editor                                                   */
/* ------------------------------------------------------------------ */

function LayerEditor({ block, level }: { block: LayerEditorInteractive; level: HeadingLevel }) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const swatch = block.swatches[active];

  return (
    <Frame {...block} level={level}>
      <div className="ssk-ix__stage">
        <svg
          className="ssk-ix__scene"
          viewBox="0 0 420 200"
          role="img"
          aria-label={`Coded illustration of a room with a window, a table, a plant and a vase. The vase layer is ${swatch.label.toLowerCase()}; every other layer is unchanged.`}
        >
          {/* Background layer — never edited */}
          <rect width="420" height="200" fill="#eadbc4" />
          <rect x="0" y="145" width="420" height="55" fill="#b48c65" />
          <rect x="30" y="20" width="100" height="100" rx="4" fill="#c5d9dd" />
          <path d="M80 20V120M30 70H130" stroke="#ffffff" strokeWidth="5" />
          <ellipse cx="250" cy="155" rx="60" ry="10" fill="#917253" />
          {/* Object layer — the only editable one */}
          <path
            className="ssk-ix__vase"
            d="M225 60H275L270 85Q320 150 250 155Q180 150 230 85Z"
            fill={swatch.color}
            stroke="#172c43"
            strokeOpacity="0.25"
            strokeWidth="2"
          />
          <path d="M250 65Q230 25 205 20M250 65Q270 20 295 30" stroke="#526b42" strokeWidth="5" fill="none" />
        </svg>
        <ul className="ssk-ix__layers" aria-label="Layers">
          <li>
            Background, window, table <span>locked</span>
          </li>
          <li className="is-editable">
            Vase <span>editable</span>
          </li>
          <li>
            Plant <span>locked</span>
          </li>
        </ul>
      </div>
      <div className="ssk-ix__chips" role="group" aria-label="Vase colour">
        {block.swatches.map((entry, index) => (
          <button
            key={entry.label}
            type="button"
            className="ssk-ix__chip ssk-ix__chip--swatch"
            aria-pressed={active === index}
            onClick={() => {
              setActive(index);
              setTouched(index !== 0);
            }}
          >
            <span className="ssk-ix__dot" style={{ background: entry.color }} aria-hidden="true" />
            {entry.label}
          </button>
        ))}
        <button
          type="button"
          className="ssk-ix__ghost"
          onClick={() => {
            setActive(0);
            setTouched(false);
          }}
        >
          Reset
        </button>
      </div>
      <div className="ssk-ix__output" aria-live="polite">
        <p>{touched ? `${block.changedStatus} Vase: ${swatch.label}.` : block.initialStatus}</p>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 03 · Router simulator                                               */
/* ------------------------------------------------------------------ */

/** Pure arithmetic, exported for tests: every task tries the small model; escalated tasks also pay for one large attempt. */
export function routerCost(tasks: number, smallCost: number, largeCost: number, escalationPercent: number) {
  const escalated = Math.round((tasks * escalationPercent) / 100);
  return { escalated, router: tasks * smallCost + escalated * largeCost, alwaysLarge: tasks * largeCost };
}

function RouterSimulator({ block, level }: { block: RouterSimulatorInteractive; level: HeadingLevel }) {
  const inputId = useId();
  const [percent, setPercent] = useState(block.defaultEscalationPercent);
  const { escalated, router, alwaysLarge } = routerCost(block.tasks, block.smallCost, block.largeCost, percent);
  // Both bars share one scale: the worst case (every task escalated).
  const scaleMax = block.tasks * (block.smallCost + block.largeCost);
  const breakEven = Math.round(((block.largeCost - block.smallCost) / block.largeCost) * 100);
  const comparison = router < alwaysLarge ? "lower" : router === alwaysLarge ? "equal" : "higher";
  const verdict =
    comparison === "lower"
      ? `Router: ${router} units — ${alwaysLarge - router} fewer than always-large.`
      : comparison === "equal"
        ? `Router: ${router} units — the same as always-large. This is the break-even point.`
        : `Router: ${router} units — ${router - alwaysLarge} more than always-large.`;

  return (
    <Frame {...block} level={level}>
      <div className="ssk-ix__slider">
        <label htmlFor={inputId}>
          Tasks escalated after the small model: <strong>{percent}%</strong> ({escalated} of {block.tasks})
        </label>
        <input
          id={inputId}
          type="range"
          min={0}
          max={100}
          step={1}
          value={percent}
          aria-valuetext={`${percent} percent escalated, ${escalated} of ${block.tasks} tasks`}
          onChange={(event) => setPercent(Number(event.target.value))}
        />
        <div className="ssk-ix__scale" aria-hidden="true">
          <span>0%</span>
          <span>Break-even ≈ {breakEven}%</span>
          <span>100%</span>
        </div>
      </div>
      <div className="ssk-ix__compare">
        <div className="ssk-ix__tile">
          <p className="ssk-ix__tile-label">Always large</p>
          <p className="ssk-ix__tile-value">{alwaysLarge}</p>
          <div className="ssk-ix__bar" aria-hidden="true">
            <span style={{ transform: `scaleX(${alwaysLarge / scaleMax})` }} />
          </div>
          <p className="ssk-ix__tile-sub">
            {block.tasks} × {block.largeCost}
          </p>
        </div>
        <div className={`ssk-ix__tile is-${comparison}`}>
          <p className="ssk-ix__tile-label">Router</p>
          <p className="ssk-ix__tile-value">{router}</p>
          <div className="ssk-ix__bar ssk-ix__bar--router" aria-hidden="true">
            <span style={{ transform: `scaleX(${router / scaleMax})` }} />
          </div>
          <p className="ssk-ix__tile-sub">
            {block.tasks} × {block.smallCost} + {escalated} × {block.largeCost}
          </p>
        </div>
      </div>
      <div className="ssk-ix__output" aria-live="polite">
        <p>
          {verdict} Hypothetical units only — accuracy and retries still need testing.
        </p>
      </div>
      <button type="button" className="ssk-ix__ghost" onClick={() => setPercent(block.defaultEscalationPercent)}>
        Reset to {block.defaultEscalationPercent}%
      </button>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 04 · Decision check                                                 */
/* ------------------------------------------------------------------ */

function DecisionCheck({ block, level }: { block: DecisionCheckInteractive; level: HeadingLevel }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const option = chosen === null ? null : block.options[chosen];

  return (
    <Frame {...block} level={level}>
      <p className="ssk-ix__question">{block.question}</p>
      <div className="ssk-ix__choices" role="group" aria-label={block.question}>
        {block.options.map((entry, index) => (
          <button
            key={entry.label}
            type="button"
            className="ssk-ix__choice"
            aria-pressed={chosen === index}
            data-state={chosen === index ? (entry.correct ? "correct" : "incorrect") : undefined}
            onClick={() => setChosen(index)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div className="ssk-ix__output" aria-live="polite">
        <p>
          {option ? (
            <>
              <strong>{option.correct ? "Correct." : "Not quite."}</strong> {option.feedback}
            </>
          ) : (
            "Make a decision."
          )}
        </p>
      </div>
      {chosen !== null ? (
        <button type="button" className="ssk-ix__ghost" onClick={() => setChosen(null)}>
          Try again
        </button>
      ) : null}
    </Frame>
  );
}

export function InteractiveBlock({ block, level = 3 }: { block: EditionInteractive; level?: HeadingLevel }) {
  switch (block.kind) {
    case "discovery-map":
      return <DiscoveryMap block={block} level={level} />;
    case "layer-editor":
      return <LayerEditor block={block} level={level} />;
    case "router-simulator":
      return <RouterSimulator block={block} level={level} />;
    case "decision-check":
      return <DecisionCheck block={block} level={level} />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/* Quiz                                                                */
/* ------------------------------------------------------------------ */

export function EditionQuizBlock({ quiz }: { quiz: EditionQuiz }) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const answered = picked !== null;
  const progress = done ? 1 : (index + (answered ? 1 : 0)) / total;

  // Move focus to the new question (or the final score) only after a reader action,
  // never on first render, so keyboard and screen-reader users land on fresh content.
  const focusPending = useRef(false);
  const focusQuestion = () => {
    focusPending.current = true;
  };
  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    questionRef.current?.focus();
  }, [index, done, score, picked]);

  const choose = (option: number) => {
    if (answered) return;
    setPicked(option);
    if (option === question.answer) setScore((value) => value + 1);
  };

  const next = () => {
    if (index + 1 < total) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      setDone(true);
    }
    focusQuestion();
  };

  const restart = () => {
    setIndex(0);
    setScore(0);
    setPicked(null);
    setDone(false);
    focusQuestion();
  };

  return (
    <Frame id={quiz.id} eyebrow={quiz.eyebrow} heading={quiz.heading} intro={quiz.intro} note={quiz.note} level={2}>
      <div
        className="ssk-ix__progress"
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done ? total : index + (answered ? 1 : 0)}
      >
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <p className="ssk-ix__status">
        {done ? `Finished · Score ${score} of ${total}` : `Question ${index + 1} of ${total} · Score ${score}`}
      </p>

      {done ? (
        <>
          <h3 ref={questionRef} tabIndex={-1} className="ssk-ix__question ssk-ix__question--final">
            Final score: {score}/{total}
          </h3>
          <p className="ssk-ix__intro">
            {score === total ? "Every answer correct." : "Review the stories above and try again."}
          </p>
        </>
      ) : (
        <>
          <h3 ref={questionRef} tabIndex={-1} className="ssk-ix__question">
            {question.prompt}
          </h3>
          <div className="ssk-ix__choices" role="group" aria-label={`Answers for question ${index + 1}`}>
            {question.options.map((option, optionIndex) => {
              const isAnswer = optionIndex === question.answer;
              const state = !answered ? undefined : isAnswer ? "correct" : optionIndex === picked ? "incorrect" : "muted";
              return (
                <button
                  key={option}
                  type="button"
                  className="ssk-ix__choice"
                  data-state={state}
                  aria-disabled={answered}
                  aria-pressed={optionIndex === picked}
                  onClick={() => choose(optionIndex)}
                >
                  <span className="ssk-ix__choice-key" aria-hidden="true">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  {option}
                  {state === "correct" ? <span className="ssk-ix__mark"> — correct answer</span> : null}
                  {state === "incorrect" ? <span className="ssk-ix__mark"> — your answer</span> : null}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="ssk-ix__output" aria-live="polite">
        {done ? null : answered ? (
          <p>
            <strong>{picked === question.answer ? "Correct!" : `Not quite. Correct answer: ${question.options[question.answer]}.`}</strong>{" "}
            {question.explanation}
            {question.storyId ? (
              <>
                {" "}
                <a className="inline-link" href={`#${question.storyId}`}>
                  Revisit the story
                </a>
              </>
            ) : null}
          </p>
        ) : (
          <p>Choose an answer.</p>
        )}
      </div>

      <div className="ssk-ix__actions">
        {!done ? (
          <button type="button" className="ssk-ix__primary" onClick={next} disabled={!answered}>
            {index + 1 < total ? "Next question" : "See your score"}
          </button>
        ) : null}
        <button type="button" className="ssk-ix__ghost" onClick={restart}>
          Restart quiz
        </button>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Checklist                                                           */
/* ------------------------------------------------------------------ */

export function EditionChecklistBlock({ checklist }: { checklist: EditionChecklist }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const count = checklist.items.filter((item) => checked[item.id]).length;
  const total = checklist.items.length;

  return (
    <Frame {...checklist} level={2}>
      <ul className="ssk-ix__checklist">
        {checklist.items.map((item) => (
          <li key={item.id}>
            <label>
              <input
                type="checkbox"
                checked={Boolean(checked[item.id])}
                onChange={(event) => setChecked((state) => ({ ...state, [item.id]: event.target.checked }))}
              />
              <span>
                <strong>{item.audience}:</strong> {item.text}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="ssk-ix__output" aria-live="polite">
        <p>
          {count} of {total} completed{count === total ? " — mission complete." : "."}
        </p>
      </div>
      {count > 0 ? (
        <button type="button" className="ssk-ix__ghost" onClick={() => setChecked({})}>
          Clear checklist
        </button>
      ) : null}
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Build-or-Skip experiment                                            */
/* ------------------------------------------------------------------ */

type ExperimentFields = {
  baselineRecall: string;
  candidateRecall: string;
  baselineLatency: string;
  candidateLatency: string;
  baselineWrong: string;
  candidateWrong: string;
};

const EMPTY_FIELDS: ExperimentFields = {
  baselineRecall: "",
  candidateRecall: "",
  baselineLatency: "",
  candidateLatency: "",
  baselineWrong: "",
  candidateWrong: "",
};

function toNumber(value: string) {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Pure decision, exported for tests. Null while either recall is missing or out of range. */
export function buildOrSkip(input: {
  baselineRecall: number | null;
  candidateRecall: number | null;
  baselineWrong: number | null;
  candidateWrong: number | null;
  threshold: number;
}) {
  const { baselineRecall, candidateRecall, baselineWrong, candidateWrong, threshold } = input;
  if (baselineRecall === null || candidateRecall === null) return null;
  if ([baselineRecall, candidateRecall].some((value) => value < 0 || value > 100)) return null;
  const gain = Math.round((candidateRecall - baselineRecall) * 10) / 10;
  const moreWrong = baselineWrong !== null && candidateWrong !== null && candidateWrong > baselineWrong;
  return { gain, moreWrong, build: gain >= threshold && !moreWrong };
}

export function EditionExperimentBlock({ experiment }: { experiment: EditionExperiment }) {
  const baseId = useId();
  const [fields, setFields] = useState<ExperimentFields>(EMPTY_FIELDS);
  const [threshold, setThreshold] = useState(String(experiment.defaultThreshold));

  const result = buildOrSkip({
    baselineRecall: toNumber(fields.baselineRecall),
    candidateRecall: toNumber(fields.candidateRecall),
    baselineWrong: toNumber(fields.baselineWrong),
    candidateWrong: toNumber(fields.candidateWrong),
    threshold: toNumber(threshold) ?? experiment.defaultThreshold,
  });
  const baselineLatency = toNumber(fields.baselineLatency);
  const candidateLatency = toNumber(fields.candidateLatency);

  const field = (key: keyof ExperimentFields, label: string, max?: number) => (
    <label className="ssk-ix__field" htmlFor={`${baseId}-${key}`}>
      <span>{label}</span>
      <input
        id={`${baseId}-${key}`}
        type="number"
        inputMode="decimal"
        min={0}
        max={max}
        step="any"
        value={fields[key]}
        onChange={(event) => setFields((state) => ({ ...state, [key]: event.target.value }))}
      />
    </label>
  );

  return (
    <Frame {...experiment} level={2}>
      <ol className="ssk-ix__protocol">
        {experiment.protocol.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="ssk-ix__intro">Ran it? Enter your own numbers — the fields start empty and nothing is sent anywhere.</p>
      <div className="ssk-ix__grid">
        <fieldset className="ssk-ix__fieldset">
          <legend>{experiment.baselineLabel}</legend>
          {field("baselineRecall", `${experiment.metricLabel} (%)`, 100)}
          {field("baselineLatency", "Median latency (ms)")}
          {field("baselineWrong", "Incorrect citations")}
        </fieldset>
        <fieldset className="ssk-ix__fieldset">
          <legend>{experiment.candidateLabel}</legend>
          {field("candidateRecall", `${experiment.metricLabel} (%)`, 100)}
          {field("candidateLatency", "Median latency (ms)")}
          {field("candidateWrong", "Incorrect citations")}
        </fieldset>
      </div>
      <label className="ssk-ix__field ssk-ix__field--inline" htmlFor={`${baseId}-threshold`}>
        <span>Smallest {experiment.metricLabel} gain you would call useful (points)</span>
        <input
          id={`${baseId}-threshold`}
          type="number"
          inputMode="decimal"
          min={0}
          max={100}
          step="any"
          value={threshold}
          onChange={(event) => setThreshold(event.target.value)}
        />
      </label>
      <div className={`ssk-ix__output ssk-ix__verdict${result ? (result.build ? " is-build" : " is-skip") : ""}`} aria-live="polite">
        {result ? (
          <p>
            <strong>{result.build ? "Build." : "Skip — keep the baseline."}</strong>{" "}
            {experiment.candidateLabel} changed {experiment.metricLabel} by {result.gain > 0 ? "+" : ""}
            {result.gain} points against your threshold of {toNumber(threshold) ?? experiment.defaultThreshold}.
            {result.moreWrong ? " It also produced more incorrect citations, which blocks a build on its own." : ""}
            {baselineLatency !== null && candidateLatency !== null
              ? ` Latency: ${candidateLatency - baselineLatency >= 0 ? "+" : ""}${Math.round(candidateLatency - baselineLatency)} ms versus the baseline — weigh it yourself.`
              : ""}{" "}
            {result.build ? experiment.buildText : experiment.skipText}
          </p>
        ) : (
          <p>Enter both {experiment.metricLabel} values (0–100) to see a Build-or-Skip verdict for your own run.</p>
        )}
      </div>
      <button
        type="button"
        className="ssk-ix__ghost"
        onClick={() => {
          setFields(EMPTY_FIELDS);
          setThreshold(String(experiment.defaultThreshold));
        }}
      >
        Clear my numbers
      </button>
    </Frame>
  );
}
