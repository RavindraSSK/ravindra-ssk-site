"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  AudioLines,
  CheckCircle2,
  Code2,
  Eye,
  FlaskConical,
  GraduationCap,
  Layers,
  Lock,
  Microscope,
  Network,
  Palette,
  Pencil,
  Route,
  Search,
  XCircle,
  type LucideIcon,
} from "lucide-react";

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
 * Each experience has its own visual language so the article never repeats itself:
 * icon map · editor window · task-grid dashboard · case file · lab notebook ·
 * mission board · quiz card. Shared ground rules:
 * - Fully client-side. No network calls, no storage, no analytics events.
 * - Native buttons, checkboxes and range inputs, so Tab / Enter / Space / arrow keys
 *   work without custom key handling; state is announced through polite live regions
 *   and never conveyed by colour alone.
 * - Every number is synthetic or typed by the reader; nothing is vendor data.
 * - Motion is transform/opacity only (150–200 ms) and off under prefers-reduced-motion.
 */

type HeadingLevel = 2 | 3;
type Variant = "map" | "editor" | "router" | "case" | "lab" | "mission" | "quiz";

function Frame({
  id,
  eyebrow,
  heading,
  intro,
  note,
  level,
  variant,
  children,
}: {
  id: string;
  eyebrow: string;
  heading: string;
  intro?: string;
  note?: string;
  level: HeadingLevel;
  variant: Variant;
  children: ReactNode;
}) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <section className={`ssk-ix ssk-ix--${variant}`} id={id} aria-labelledby={`${id}-title`}>
      <div className="ssk-ix__head">
        <span className="ssk-ix__eyebrow">{eyebrow}</span>
        <Heading id={`${id}-title`} className="ssk-ix__title">
          {heading}
        </Heading>
        {intro ? <p className="ssk-ix__intro">{intro}</p> : null}
      </div>
      <div className="ssk-ix__body">
        {children}
        {note ? <p className="ssk-ix__note">{note}</p> : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 01 · Discovery map — numbered icon tiles                            */
/* ------------------------------------------------------------------ */

const MAP_ICONS: Record<DiscoveryMapInteractive["items"][number]["icon"], LucideIcon> = {
  eye: Eye,
  layers: Layers,
  route: Route,
  audio: AudioLines,
  search: Search,
  microscope: Microscope,
  network: Network,
};

function DiscoveryMap({ block, level }: { block: DiscoveryMapInteractive; level: HeadingLevel }) {
  const [selected, setSelected] = useState<number | null>(null);
  const item = selected === null ? null : block.items[selected];
  const Icon = item ? MAP_ICONS[item.icon] : null;

  return (
    <Frame {...block} level={level} variant="map">
      <div className="ssk-ix__tiles" role="group" aria-label={block.prompt}>
        {block.items.map((entry, index) => {
          const TileIcon = MAP_ICONS[entry.icon];
          return (
            <button
              key={entry.storyId}
              type="button"
              className="ssk-ix__tile-btn"
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              <span className="ssk-ix__tile-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <TileIcon aria-hidden="true" size={24} strokeWidth={1.75} />
              <span className="ssk-ix__tile-label">{entry.label}</span>
            </button>
          );
        })}
      </div>
      <div className="ssk-ix__detail" aria-live="polite">
        {item && Icon && selected !== null ? (
          <div className="ssk-ix__detail-inner" key={item.storyId}>
            <Icon aria-hidden="true" size={32} strokeWidth={1.5} className="ssk-ix__detail-icon" />
            <p>
              <strong>{item.label}.</strong> {item.detail}
            </p>
            <a className="ssk-ix__jump" href={`#${item.storyId}`}>
              Jump to story {String(selected + 1).padStart(2, "0")} <span aria-hidden="true">↓</span>
            </a>
          </div>
        ) : (
          <p className="ssk-ix__detail-empty">{block.prompt}</p>
        )}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 02 · Layer editor — an editor window with a layers panel            */
/* ------------------------------------------------------------------ */

function LayerEditor({ block, level }: { block: LayerEditorInteractive; level: HeadingLevel }) {
  const [active, setActive] = useState(0);
  const [edits, setEdits] = useState(0);
  const swatch = block.swatches[active];

  return (
    <Frame {...block} level={level} variant="editor">
      <div className="ssk-ix__window">
        <div className="ssk-ix__window-bar" aria-hidden="true">
          <span />
          <span />
          <span />
          <p>room-scene.svg · coded demo</p>
        </div>
        <div className="ssk-ix__window-body">
          <div className="ssk-ix__canvas">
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
              {/* Object layer — the only editable one; dashed outline = its mask */}
              <path className="ssk-ix__vase" d="M225 60H275L270 85Q320 150 250 155Q180 150 230 85Z" fill={swatch.color} />
              <path
                d="M225 60H275L270 85Q320 150 250 155Q180 150 230 85Z"
                fill="none"
                stroke="#172c43"
                strokeWidth="1.5"
                strokeDasharray="5 4"
                opacity="0.55"
              />
              <path d="M250 65Q230 25 205 20M250 65Q270 20 295 30" stroke="#526b42" strokeWidth="5" fill="none" />
            </svg>
            <div className="ssk-ix__fill">
              <p className="ssk-ix__panel-title" id={`${block.id}-fill`}>
                Vase fill
              </p>
              <div className="ssk-ix__swatches" role="group" aria-labelledby={`${block.id}-fill`}>
                {block.swatches.map((entry, index) => (
                  <button
                    key={entry.label}
                    type="button"
                    className="ssk-ix__swatch"
                    aria-pressed={active === index}
                    onClick={() => {
                      setActive(index);
                      setEdits((count) => (index === active ? count : count + 1));
                    }}
                  >
                    <span className="ssk-ix__dot" style={{ background: entry.color }} aria-hidden="true" />
                    {entry.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="ssk-ix__panel">
            <p className="ssk-ix__panel-title">Layers</p>
            <ul className="ssk-ix__layers">
              <li>
                <Lock aria-hidden="true" size={14} /> Background · window · table
                <span className="sr-only"> (locked)</span>
              </li>
              <li>
                <Lock aria-hidden="true" size={14} /> Plant
                <span className="sr-only"> (locked)</span>
              </li>
              <li className="is-editable">
                <Pencil aria-hidden="true" size={14} /> Vase
                <span className="ssk-ix__swatch-chip" style={{ background: swatch.color }} aria-hidden="true" />
                <span className="sr-only"> (editable, {swatch.label})</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="ssk-ix__window-status">
          <span>
            Edits: <strong>{edits}</strong>
          </span>
          <span>
            Changed outside mask: <strong>0</strong>
          </span>
          <button
            type="button"
            className="ssk-ix__ghost ssk-ix__ghost--small"
            onClick={() => {
              setActive(0);
              setEdits(0);
            }}
          >
            Reset
          </button>
        </div>
      </div>
      <div className="ssk-ix__output" aria-live="polite">
        <p>{edits > 0 ? `${block.changedStatus} Vase: ${swatch.label}.` : block.initialStatus}</p>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 03 · Router simulator — a 100-task grid dashboard                   */
/* ------------------------------------------------------------------ */

/** Pure arithmetic: every task tries the small model; escalated tasks also pay for one large attempt. */
export function routerCost(tasks: number, smallCost: number, largeCost: number, escalationPercent: number) {
  const escalated = Math.round((tasks * escalationPercent) / 100);
  return { escalated, router: tasks * smallCost + escalated * largeCost, alwaysLarge: tasks * largeCost };
}

function RouterSimulator({ block, level }: { block: RouterSimulatorInteractive; level: HeadingLevel }) {
  const inputId = useId();
  const [percent, setPercent] = useState(block.defaultEscalationPercent);
  const { escalated, router, alwaysLarge } = routerCost(block.tasks, block.smallCost, block.largeCost, percent);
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
    <Frame {...block} level={level} variant="router">
      <div className="ssk-ix__router">
        <div className="ssk-ix__waffle-wrap">
          <div className="ssk-ix__waffle" aria-hidden="true">
            {Array.from({ length: block.tasks }, (_, index) => (
              <span key={index} className={index < escalated ? "is-escalated" : undefined} />
            ))}
          </div>
          <p className="ssk-ix__legend" aria-hidden="true">
            <span className="ssk-ix__key ssk-ix__key--small" /> Small model only
            <span className="ssk-ix__key ssk-ix__key--large" /> Escalated to large
          </p>
        </div>
        <div className="ssk-ix__router-side">
          <div className="ssk-ix__slider">
            <label htmlFor={inputId}>
              Escalated after the small model: <strong>{percent}%</strong> ({escalated} of {block.tasks})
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
              <span>break-even ≈ {breakEven}%</span>
              <span>100%</span>
            </div>
          </div>
          <dl className="ssk-ix__meters">
            <div>
              <dt>Always large</dt>
              <dd>
                <span className="ssk-ix__meter-value">{alwaysLarge}</span>
                <span className="ssk-ix__meter-math">
                  {block.tasks} × {block.largeCost}
                </span>
                <span className="ssk-ix__bar" aria-hidden="true">
                  <span style={{ transform: `scaleX(${alwaysLarge / scaleMax})` }} />
                </span>
              </dd>
            </div>
            <div className={`is-${comparison}`}>
              <dt>Router</dt>
              <dd>
                <span className="ssk-ix__meter-value">{router}</span>
                <span className="ssk-ix__meter-math">
                  {block.tasks} × {block.smallCost} + {escalated} × {block.largeCost}
                </span>
                <span className="ssk-ix__bar ssk-ix__bar--router" aria-hidden="true">
                  <span style={{ transform: `scaleX(${router / scaleMax})` }} />
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <div className={`ssk-ix__output is-${comparison}`} aria-live="polite">
        <p>{verdict} Hypothetical units only — accuracy and retries still need testing.</p>
      </div>
      <button type="button" className="ssk-ix__ghost" onClick={() => setPercent(block.defaultEscalationPercent)}>
        Reset to {block.defaultEscalationPercent}%
      </button>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 04 · Decision check — a case file with a verdict stamp              */
/* ------------------------------------------------------------------ */

function DecisionCheck({ block, level }: { block: DecisionCheckInteractive; level: HeadingLevel }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const option = chosen === null ? null : block.options[chosen];

  return (
    <Frame {...block} level={level} variant="case">
      <div className="ssk-ix__case">
        {block.evidence ? (
          <div className="ssk-ix__file">
            <p className="ssk-ix__file-title">{block.evidence.title}</p>
            <dl>
              {block.evidence.rows.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            {option ? (
              <p
                key={chosen}
                className={`ssk-ix__stamp ${option.correct ? "is-correct" : "is-incorrect"}`}
                aria-hidden="true"
              >
                {option.correct ? "Hypothesis" : "Overclaim"}
              </p>
            ) : null}
          </div>
        ) : null}
        <div className="ssk-ix__case-side">
          <p className="ssk-ix__question">{block.question}</p>
          <div className="ssk-ix__verdicts" role="group" aria-label={block.question}>
            {block.options.map((entry, index) => (
              <button
                key={entry.label}
                type="button"
                className="ssk-ix__verdict-btn"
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
                "Read the file, then make a decision."
              )}
            </p>
          </div>
          {chosen !== null ? (
            <button type="button" className="ssk-ix__ghost" onClick={() => setChosen(null)}>
              Try again
            </button>
          ) : null}
        </div>
      </div>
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
/* Quiz — a card with per-question result dots                         */
/* ------------------------------------------------------------------ */

export function EditionQuizBlock({ quiz }: { quiz: EditionQuiz }) {
  const total = quiz.questions.length;
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(total).fill(null));
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const focusPending = useRef(false);
  const question = quiz.questions[index];
  const answered = picked !== null;
  const score = results.filter(Boolean).length;

  // Move focus to the new question (or the final score) only after a reader action,
  // never on first render, so keyboard and screen-reader users land on fresh content.
  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    questionRef.current?.focus();
  }, [index, done, picked]);

  const choose = (option: number) => {
    if (answered) return;
    setPicked(option);
    setResults((state) => state.map((value, i) => (i === index ? option === question.answer : value)));
  };

  const next = () => {
    focusPending.current = true;
    if (index + 1 < total) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      setDone(true);
    }
  };

  const restart = () => {
    focusPending.current = true;
    setIndex(0);
    setResults(Array(total).fill(null));
    setPicked(null);
    setDone(false);
  };

  return (
    <Frame id={quiz.id} eyebrow={quiz.eyebrow} heading={quiz.heading} intro={quiz.intro} note={quiz.note} level={2} variant="quiz">
      <ol className="ssk-ix__dots" aria-label="Quiz progress">
        {results.map((result, i) => {
          const state = result === null ? (i === index && !done ? "current" : "pending") : result ? "correct" : "incorrect";
          const spoken = { current: "current", pending: "not answered", correct: "correct", incorrect: "incorrect" }[state];
          return (
            <li key={i} className={`is-${state}`}>
              <span aria-hidden="true">{result === null ? i + 1 : result ? "✓" : "✕"}</span>
              <span className="sr-only">
                Question {i + 1}: {spoken}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="ssk-ix__status">
        {done ? `Finished · Score ${score} of ${total}` : `Question ${index + 1} of ${total} · Score ${score}`}
      </p>

      {done ? (
        <div className="ssk-ix__final">
          <h3 ref={questionRef} tabIndex={-1} className="ssk-ix__question ssk-ix__question--final">
            Final score: {score}/{total}
          </h3>
          <p className="ssk-ix__intro">
            {score === total
              ? "Every answer correct — you read this week like a reviewer."
              : score >= total - 2
                ? "Strong result. Revisit the stories marked ✕ above."
                : "These were meant to be tricky. Revisit the stories marked ✕ and try again."}
          </p>
        </div>
      ) : (
        <>
          <h3 ref={questionRef} tabIndex={-1} className="ssk-ix__question">
            {question.prompt}
          </h3>
          <div className="ssk-ix__choices" role="group" aria-label={`Answers for question ${index + 1}`} key={index}>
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
                    {state === "correct" ? (
                      <CheckCircle2 size={18} />
                    ) : state === "incorrect" ? (
                      <XCircle size={18} />
                    ) : (
                      String.fromCharCode(65 + optionIndex)
                    )}
                  </span>
                  <span className="ssk-ix__choice-text">
                    {option}
                    {state === "correct" ? <span className="ssk-ix__mark"> — correct answer</span> : null}
                    {state === "incorrect" ? <span className="ssk-ix__mark"> — your answer</span> : null}
                  </span>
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
/* Checklist — a mission board with a progress ring                    */
/* ------------------------------------------------------------------ */

const AUDIENCE_ICONS: Record<string, LucideIcon> = {
  student: GraduationCap,
  developer: Code2,
  creator: Palette,
};

export function EditionChecklistBlock({ checklist }: { checklist: EditionChecklist }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const count = checklist.items.filter((item) => checked[item.id]).length;
  const total = checklist.items.length;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;

  return (
    <Frame {...checklist} level={2} variant="mission">
      <div className="ssk-ix__mission">
        <div className="ssk-ix__ring" aria-hidden="true">
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r={radius} className="ssk-ix__ring-track" />
            <circle
              cx="32"
              cy="32"
              r={radius}
              className="ssk-ix__ring-fill"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - count / total)}
            />
          </svg>
          <span>
            {count}/{total}
          </span>
        </div>
        <ul className="ssk-ix__missions">
          {checklist.items.map((item) => {
            const Icon = AUDIENCE_ICONS[item.id] ?? FlaskConical;
            const isChecked = Boolean(checked[item.id]);
            return (
              <li key={item.id} className={isChecked ? "is-done" : undefined}>
                <label>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(event) => setChecked((state) => ({ ...state, [item.id]: event.target.checked }))}
                  />
                  <Icon aria-hidden="true" size={22} strokeWidth={1.75} className="ssk-ix__mission-icon" />
                  <span>
                    <strong>{item.audience}</strong> <span className="ssk-ix__mission-text">{item.text}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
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
/* Build-or-Skip experiment — a lab notebook                           */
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

/** Pure decision. Null while either recall is missing or out of range. */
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
  const thresholdValue = toNumber(threshold) ?? experiment.defaultThreshold;

  const result = buildOrSkip({
    baselineRecall: toNumber(fields.baselineRecall),
    candidateRecall: toNumber(fields.candidateRecall),
    baselineWrong: toNumber(fields.baselineWrong),
    candidateWrong: toNumber(fields.candidateWrong),
    threshold: thresholdValue,
  });
  const baselineLatency = toNumber(fields.baselineLatency);
  const candidateLatency = toNumber(fields.candidateLatency);

  const field = (key: keyof ExperimentFields, label: string, unit: string, max?: number) => (
    <label className="ssk-ix__field" htmlFor={`${baseId}-${key}`}>
      <span>{label}</span>
      <span className="ssk-ix__input-wrap">
        <input
          id={`${baseId}-${key}`}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          step="any"
          placeholder="—"
          value={fields[key]}
          onChange={(event) => setFields((state) => ({ ...state, [key]: event.target.value }))}
        />
        <span className="ssk-ix__unit" aria-hidden="true">
          {unit}
        </span>
      </span>
    </label>
  );

  return (
    <Frame {...experiment} level={2} variant="lab">
      <ol className="ssk-ix__protocol">
        {experiment.protocol.map((step, index) => (
          <li key={step}>
            <span className="ssk-ix__step" aria-hidden="true">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <p className="ssk-ix__lab-hint">Ran it? Record your own numbers — the fields start empty and nothing leaves this page.</p>
      <div className="ssk-ix__columns">
        <fieldset className="ssk-ix__fieldset">
          <legend>{experiment.baselineLabel}</legend>
          {field("baselineRecall", experiment.metricLabel, "%", 100)}
          {field("baselineLatency", "Median latency", "ms")}
          {field("baselineWrong", "Incorrect citations", "#")}
        </fieldset>
        <span className="ssk-ix__vs" aria-hidden="true">
          vs
        </span>
        <fieldset className="ssk-ix__fieldset">
          <legend>{experiment.candidateLabel}</legend>
          {field("candidateRecall", experiment.metricLabel, "%", 100)}
          {field("candidateLatency", "Median latency", "ms")}
          {field("candidateWrong", "Incorrect citations", "#")}
        </fieldset>
      </div>
      <label className="ssk-ix__field ssk-ix__field--inline" htmlFor={`${baseId}-threshold`}>
        <span>Smallest {experiment.metricLabel} gain you would call useful</span>
        <span className="ssk-ix__input-wrap">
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
          <span className="ssk-ix__unit" aria-hidden="true">
            pts
          </span>
        </span>
      </label>
      <div className={`ssk-ix__decision${result ? (result.build ? " is-build" : " is-skip") : ""}`} aria-live="polite">
        <p className="ssk-ix__decision-badge" aria-hidden="true">
          {result ? (result.build ? "Build" : "Skip") : "?"}
        </p>
        <p>
          {result ? (
            <>
              <strong>{result.build ? "Build." : "Skip — keep the baseline."}</strong> {experiment.candidateLabel} changed{" "}
              {experiment.metricLabel} by {result.gain > 0 ? "+" : ""}
              {result.gain} points against your threshold of {thresholdValue}.
              {result.moreWrong ? " It also produced more incorrect citations, which blocks a build on its own." : ""}
              {baselineLatency !== null && candidateLatency !== null
                ? ` Latency: ${candidateLatency - baselineLatency >= 0 ? "+" : ""}${Math.round(candidateLatency - baselineLatency)} ms versus the baseline — weigh it yourself.`
                : ""}{" "}
              {result.build ? experiment.buildText : experiment.skipText}
            </>
          ) : (
            `Enter both ${experiment.metricLabel} values (0–100) to see a Build-or-Skip verdict for your own run.`
          )}
        </p>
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
