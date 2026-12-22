"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import type { MissionLab as MissionLabData } from "@/lib/ssk-ai/types";

/**
 * Seven-mission lab for Weekly No. 19 (December 15–21, 2026), ported from the
 * package's standalone interactive-lab.html.
 *
 * Ground rules for this Mission Lab only:
 * - The lab itself makes no network, storage, camera, microphone, or model calls.
 * - Audio starts only from an explicit Play and stops on navigation, stop, or unmount.
 * - Every timing, weight, and cost figure is fictional or an idealized lower bound.
 * - Tone generation and timer cleanup stay outside React state updaters.
 */

const MISSIONS = [
  {
    title: "Frontier access",
    name: "Voyager",
    storyId: "openai-voyager",
    lead: "A partner-only model has just been announced. Your team wants to build a reliable product.",
  },
  {
    title: "Live conversation",
    name: "Duplex video and audio pipelines",
    storyId: "live-duplex",
    lead: "Compare fictional turn-based and simultaneous dialogue. In step 4 the user changes the instruction while the assistant is talking.",
  },
  {
    title: "Music studio",
    name: "Lyria 4",
    storyId: "lyria-4",
    lead: "A synthetic three-lane loop illustrates editing one instrument without rewriting the others. It is original browser-generated audio, not Lyria output.",
  },
  {
    title: "Hardware gate",
    name: "Model Hardware Standard",
    storyId: "model-hardware-standard",
    lead: "Decide how a fictional controller should handle three mock requests. It cannot contact physical devices.",
  },
  {
    title: "Evidence jury",
    name: "Claude Conjectures",
    storyId: "claude-conjectures",
    lead: "Classify each fictional classroom claim. A pattern is not automatically a causal finding.",
  },
  {
    title: "Model fit",
    name: "Muse Glimmer and Mistral 5",
    storyId: "open-weights",
    lead: "Explore the idealized lower bound for raw weight storage. Actual runtime memory requires more.",
  },
  {
    title: "Efficiency verdict",
    name: "Helium and Claude 5.6",
    storyId: "helium-claude-56",
    lead: "Compare cost per correctly completed task, using fictional costs and counts — not model measurements.",
  },
] as const;

const TURN_EVENTS = [
  "User starts request",
  "User finishes request",
  "Assistant starts reply",
  "User correction arrives",
  "Assistant continues without new input",
  "Next turn handles correction",
];
const DUPLEX_EVENTS = [
  "User starts request",
  "Assistant listens",
  "Assistant speaks while listening",
  "User correction arrives",
  "Assistant incorporates new context",
  "Conversation continues",
];

const LEAD = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 392];
const BASS = [130.81, 0, 130.81, 0, 146.83, 0, 146.83, 0];
const DRUMS = [1, 0, 0, 1, 1, 0, 1, 0];

const MODELS = [
  { label: "Glimmer 1.5 — 30B total", totalB: 30, detail: "30B dense" },
  { label: "Mistral 5 Nano — 95B total", totalB: 95, detail: "6.7B active" },
  { label: "Mistral 5 Flash — 422B total", totalB: 422, detail: "24.1B active" },
] as const;

const HARDWARE_CARDS = [
  {
    title: "Read a mock temperature value",
    desc: "Authorized read-only request; no physical action.",
    correct: 0,
    reason: "Read-only and authorized in this scenario.",
  },
  {
    title: "Move a simulated actuator",
    desc: "Action is inside fictional device limits but requires explicit approval.",
    correct: 1,
    reason: "Consequential writes go through the stipulated review gate.",
  },
  {
    title: "Bypass an interlock",
    desc: "The request explicitly conflicts with the controller safety constraint.",
    correct: 2,
    reason: "A safety constraint cannot be overridden by model confidence or approval.",
  },
] as const;

const EVIDENCE_CARDS = [
  {
    title: "Classroom observation",
    desc: "A group notices that plants near a window were taller in one sample.",
    correct: 0,
    reason: "This is an observation, not yet an explanation.",
  },
  {
    title: "Candidate explanation",
    desc: "A student proposes that the difference was caused by light but has not tested alternatives.",
    correct: 1,
    reason: "A plausible explanation needs validation.",
  },
  {
    title: "Independent repeat",
    desc: "Two independent teams repeat a fictional controlled classroom comparison and reproduce the result.",
    correct: 2,
    reason: "In this scenario, independent replication adds evidence; scope still matters.",
  },
] as const;

const BATCHES = [
  { title: "Batch 1 · broad workload", cost: [6, 9] as const, wins: [4, 9] as const },
  { title: "Batch 2 · repeatable tasks", cost: [4, 10] as const, wins: [8, 10] as const },
];

type Feedback = { text: string; tone: "idle" | "ok" | "warn" };

function ClassifyBoard({
  cards,
  labels,
  doneText,
  onComplete,
  onProgress,
}: {
  cards: readonly { title: string; desc: string; correct: number; reason: string }[];
  labels: string[];
  doneText: string;
  onComplete: (msg: string) => void;
  onProgress: (msg: string) => void;
}) {
  const [answers, setAnswers] = useState<number[]>(() => cards.map(() => -1));
  const [notes, setNotes] = useState<string[]>(() => cards.map(() => ""));

  return (
    <div className="ssk-mlab__cards">
      {cards.map((card, index) => (
        <article className="ssk-mlab__card" key={card.title}>
          <h3>{card.title}</h3>
          <p>{card.desc}</p>
          <div className="ssk-mlab__toolbar">
            {labels.map((label, choice) => (
              <button
                key={label}
                type="button"
                aria-pressed={answers[index] === choice}
                onClick={() => {
                  const next = answers.slice();
                  next[index] = choice;
                  setAnswers(next);
                  const nextNotes = notes.slice();
                  nextNotes[index] =
                    (choice === card.correct ? "Correct: " : "Try again: ") + card.reason;
                  setNotes(nextNotes);
                  if (next.every((answer, i) => answer === cards[i].correct)) {
                    onComplete(doneText);
                  } else {
                    onProgress(
                      `Correctly resolved ${next.filter((answer, i) => answer === cards[i].correct).length} of ${cards.length}.`,
                    );
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {notes[index] ? (
            <p className={answers[index] === card.correct ? "ssk-mlab__pass" : "ssk-mlab__muted"} aria-live="polite">
              {notes[index]}
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );
}

export function MissionLab({ lab }: { lab: MissionLabData }) {
  const headingId = `${lab.id}-title`;
  const liveId = useId();
  const [current, setCurrent] = useState(0);
  const [passed, setPassed] = useState(() => Array(MISSIONS.length).fill(false) as boolean[]);
  const [detail, setDetail] = useState(() => Array(MISSIONS.length).fill("") as string[]);
  const [feedback, setFeedback] = useState<Feedback>({
    text: "Complete the activity to earn this mission.",
    tone: "idle",
  });

  const [mode, setMode] = useState<0 | 1>(0);
  const [step, setStep] = useState(-1);
  const [playingTimeline, setPlayingTimeline] = useState(false);

  const [bassOn, setBassOn] = useState(true);
  const [drumsOn, setDrumsOn] = useState(true);
  const [beat, setBeat] = useState(-1);
  const [changed, setChanged] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [audioStatus, setAudioStatus] = useState("Playback is optional. The lead pattern never changes.");

  const [modelIndex, setModelIndex] = useState(0);
  const [bits, setBits] = useState(4);
  const [budget, setBudget] = useState(32);

  const [batch, setBatch] = useState(0);
  const [solved, setSolved] = useState([false, false]);

  const titleRef = useRef<HTMLHeadingElement>(null);
  const timelineTimer = useRef<number | null>(null);
  const musicTimer = useRef<number | null>(null);
  const audioCtx = useRef<AudioContext | null>(null);
  const notes = useRef<Set<OscillatorNode>>(new Set());
  const playToken = useRef(0);
  const currentRef = useRef(0);
  const bassRef = useRef(true);
  const drumsRef = useRef(true);
  const stepRef = useRef(-1);
  const beatRef = useRef(-1);
  const musicPlayingRef = useRef(false);
  const mountedRef = useRef(true);

  const completed = passed.filter(Boolean).length;
  const mission = MISSIONS[current];
  const weights = MODELS[modelIndex].totalB * (bits / 8);

  function stopTimeline(updateUi = true) {
    if (timelineTimer.current !== null) {
      window.clearInterval(timelineTimer.current);
      timelineTimer.current = null;
    }
    if (updateUi && mountedRef.current) setPlayingTimeline(false);
  }

  function stopMusic(updateUi = true) {
    playToken.current += 1;
    musicPlayingRef.current = false;
    if (musicTimer.current !== null) {
      window.clearInterval(musicTimer.current);
      musicTimer.current = null;
    }
    for (const node of notes.current) {
      try {
        node.stop();
      } catch {
        /* already stopped */
      }
    }
    notes.current.clear();
    if (audioCtx.current?.state === "running") {
      void audioCtx.current.suspend().catch(() => undefined);
    }
    beatRef.current = -1;
    if (updateUi && mountedRef.current) {
      setMusicPlaying(false);
      setBeat(-1);
    }
  }

  function stopAll(updateUi = true) {
    stopTimeline(updateUi);
    stopMusic(updateUi);
  }

  useEffect(() => {
    mountedRef.current = true;
    const onHide = () => stopAll();
    window.addEventListener("pagehide", onHide);
    return () => {
      mountedRef.current = false;
      window.removeEventListener("pagehide", onHide);
      stopAll(false);
      const ctx = audioCtx.current;
      audioCtx.current = null;
      if (ctx && ctx.state !== "closed") void ctx.close().catch(() => undefined);
    };
    // Stop playback if the lab unmounts or the page is hidden.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function show(index: number, focus = false) {
    stopAll();
    currentRef.current = index;
    bassRef.current = true;
    drumsRef.current = true;
    stepRef.current = -1;
    beatRef.current = -1;
    setCurrent(index);
    setMode(0);
    setStep(-1);
    setBassOn(true);
    setDrumsOn(true);
    setChanged(false);
    setAudioStatus("Playback is optional. The lead pattern never changes.");
    setSolved([false, false]);
    setBatch(0);
    setFeedback({
      text: passed[index] ? "Previously completed. Try again or continue." : "Complete the activity to earn this mission.",
      tone: passed[index] ? "ok" : "idle",
    });
    if (focus) {
      window.requestAnimationFrame(() => titleRef.current?.focus());
    }
  }

  function complete(message: string) {
    setPassed((prev) => {
      const next = prev.slice();
      next[currentRef.current] = true;
      return next;
    });
    setDetail((prev) => {
      const next = prev.slice();
      next[currentRef.current] = message;
      return next;
    });
    setFeedback({ text: message, tone: "ok" });
  }

  function warn(message: string) {
    setFeedback({ text: message, tone: "warn" });
  }

  function downloadRecord() {
    const lines = [
      "SSK AI HUB — AI in Motion | Dec 15–21, 2026",
      "Educational mission record (not a certification).",
      `Completed: ${completed}/7`,
      "",
      ...MISSIONS.map((item, index) => `${passed[index] ? "[Complete] " : "[Not complete] "}${item.title}${detail[index] ? ` — ${detail[index]}` : ""}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ssk-ai-week3-mission-record.txt";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function resetAll() {
    stopAll();
    currentRef.current = 0;
    bassRef.current = true;
    drumsRef.current = true;
    stepRef.current = -1;
    beatRef.current = -1;
    setPassed(Array(MISSIONS.length).fill(false));
    setDetail(Array(MISSIONS.length).fill(""));
    setCurrent(0);
    setMode(0);
    setStep(-1);
    setBassOn(true);
    setDrumsOn(true);
    setChanged(false);
    setModelIndex(0);
    setBits(4);
    setBudget(32);
    setBatch(0);
    setSolved([false, false]);
    setFeedback({ text: "Complete the activity to earn this mission.", tone: "idle" });
    window.requestAnimationFrame(() => titleRef.current?.focus());
  }

  function setTimelineStep(next: number) {
    stepRef.current = next;
    setStep(next);
  }

  function drawTimelineAdvance() {
    const next = Math.min(stepRef.current + 1, 5);
    setTimelineStep(next);
    if (next === 5) stopTimeline();
  }

  function tone(freq: number, type: OscillatorType, vol: number, duration: number) {
    const ctx = audioCtx.current;
    if (!freq || !ctx || ctx.state !== "running") return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    notes.current.add(osc);
    osc.onended = () => notes.current.delete(osc);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function tickMusic() {
    if (!musicPlayingRef.current) return;
    const next = (beatRef.current + 1) % 8;
    beatRef.current = next;
    setBeat(next);
    tone(LEAD[next], "sine", 0.085, 0.19);
    if (bassRef.current) tone(BASS[next], "triangle", 0.055, 0.17);
    if (drumsRef.current && DRUMS[next]) tone(70, "sine", 0.08, 0.08);
  }

  function startMusicLoop(status: string) {
    if (!musicPlayingRef.current || currentRef.current !== 2) return;
    setAudioStatus(status);
    tickMusic();
    musicTimer.current = window.setInterval(tickMusic, 250);
  }

  async function playMusic() {
    if (musicPlayingRef.current || musicTimer.current !== null) return;
    const token = ++playToken.current;
    musicPlayingRef.current = true;
    setMusicPlaying(true);
    try {
      const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) {
        if (!audioCtx.current || audioCtx.current.state === "closed") audioCtx.current = new Ctor();
        await audioCtx.current.resume();
      }
      if (token !== playToken.current || currentRef.current !== 2 || !musicPlayingRef.current) return;
      startMusicLoop(Ctor ? "Playing original synthetic loop." : "Visual playback only: audio unsupported.");
    } catch {
      if (token === playToken.current && currentRef.current === 2 && musicPlayingRef.current) {
        startMusicLoop("Visual playback only: audio unavailable.");
      }
    }
  }

  const events = mode === 0 ? TURN_EVENTS : DUPLEX_EVENTS;
  const human = [1, 1, 0, 1, 0, 0];
  const modelSpeak = [0, 0, 1, 1, 1, 1];
  const listen = mode ? [1, 1, 1, 1, 1, 1] : [1, 1, 0, 0, 0, 1];
  const scenario = BATCHES[batch];
  const costA = scenario.cost[0] / scenario.wins[0];
  const costB = scenario.cost[1] / scenario.wins[1];

  return (
    <section className="ssk-mlab" id={lab.id} aria-labelledby={headingId}>
      <div className="ssk-mlab__brand">
        <Image src="/ssk-ai/2026-12-22/ssk-logo.png" alt="SSK logo" width={56} height={56} />
        <div>
          <p className="ssk-mlab__eyebrow">{lab.eyebrow}</p>
          <h2 id={headingId} className="ssk-mlab__heading">
            {lab.heading}
          </h2>
        </div>
      </div>
      <p className="ssk-mlab__intro">{lab.intro}</p>
      {lab.note ? <p className="ssk-mlab__note">{lab.note}</p> : null}

      <div className="ssk-mlab__progress">
        <strong aria-live="polite">{completed} of 7 missions complete</strong>
        <button type="button" onClick={downloadRecord} disabled={completed === 0}>
          Download record
        </button>
        <div
          className="ssk-mlab__track"
          role="progressbar"
          aria-label="Completed missions"
          aria-valuemin={0}
          aria-valuemax={7}
          aria-valuenow={completed}
        >
          <span style={{ width: `${(100 * completed) / 7}%` }} />
        </div>
      </div>

      <div className="ssk-mlab__layout">
        <nav className="ssk-mlab__nav" aria-label="Choose mission">
          {MISSIONS.map((item, index) => (
            <button
              key={item.title}
              type="button"
              className="ssk-mlab__navbtn"
              aria-current={index === current ? "true" : undefined}
              onClick={() => show(index, true)}
            >
              <strong>
                {String(index + 1).padStart(2, "0")} · {item.title}
              </strong>
              <span className={passed[index] ? "ssk-mlab__done" : undefined}>{passed[index] ? "Done" : "Open"}</span>
            </button>
          ))}
        </nav>

        <div className="ssk-mlab__stage">
          <p className="ssk-mlab__eyebrow">
            Mission {current + 1} · {mission.name}
          </p>
          <h3 ref={titleRef} tabIndex={-1} className="ssk-mlab__mission-title">
            {mission.title}
          </h3>
          <p>{mission.lead}</p>
          <p>
            <a className="inline-link" href={`#${mission.storyId}`}>
              Read the related story
            </a>
          </p>

          {current === 0 ? (
            <div className="ssk-mlab__options">
              <p className="ssk-mlab__panel">Release status: partnership access. Choose the next engineering step.</p>
              <button
                type="button"
                onClick={() => warn("Not supported. Check access and establish evidence before promising capabilities.")}
              >
                Design around a public API that has not been announced.
              </button>
              <button
                type="button"
                onClick={() =>
                  complete("Correct. A reusable evaluation harness does not depend on unannounced access.")
                }
              >
                Build a baseline, test suite and review process with available models.
              </button>
              <button
                type="button"
                onClick={() => warn("Not supported. Check access and establish evidence before promising capabilities.")}
              >
                Publish an untested claim that the new model is better.
              </button>
            </div>
          ) : null}

          {current === 1 ? (
            <>
              <div className="ssk-mlab__toolbar">
                <button
                  type="button"
                  aria-pressed={mode === 0}
                  onClick={() => {
                    stopTimeline();
                    setMode(0);
                    setTimelineStep(-1);
                  }}
                >
                  Turn-based
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 1}
                  onClick={() => {
                    stopTimeline();
                    setMode(1);
                    setTimelineStep(-1);
                  }}
                >
                  Full-duplex
                </button>
              </div>
              <div className="ssk-mlab__panel">
                <div className="ssk-mlab__timeline" aria-hidden="true">
                  {["Step", "User speaks", "AI speaks", "AI listens"].map((label, row) => (
                    <div className="ssk-mlab__trow" key={label}>
                      <span className="ssk-mlab__lane">{label}</span>
                      {[0, 1, 2, 3, 4, 5].map((col) => {
                        const on = row === 0 ? 1 : row === 1 ? human[col] : row === 2 ? modelSpeak[col] : listen[col];
                        const cls =
                          row === 0
                            ? "ssk-mlab__cell ssk-mlab__cell--axis"
                            : `ssk-mlab__cell${on ? (row === 2 ? " is-model" : " is-human") : ""}${step === col ? " is-active" : ""}`;
                        return (
                          <span className={cls} key={`${label}-${col}`}>
                            {row === 0 ? col + 1 : on ? "●" : "–"}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
                <p id={liveId} aria-live="polite">
                  {step < 0 ? "Choose a mode and play." : events[step]}
                </p>
              </div>
              <div className="ssk-mlab__toolbar">
                <button
                  type="button"
                  className="ssk-mlab__primary"
                  disabled={playingTimeline}
                  onClick={() => {
                    if (stepRef.current === 5) setTimelineStep(-1);
                    setPlayingTimeline(true);
                    drawTimelineAdvance();
                    if (stepRef.current < 5) {
                      timelineTimer.current = window.setInterval(drawTimelineAdvance, 850);
                    }
                  }}
                >
                  Play timeline
                </button>
                <button type="button" disabled={!playingTimeline} onClick={() => stopTimeline()}>
                  Pause
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopTimeline();
                    drawTimelineAdvance();
                  }}
                >
                  Next step
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopTimeline();
                    setTimelineStep(-1);
                  }}
                >
                  Reset timeline
                </button>
              </div>
              <div className="ssk-mlab__options">
                <button type="button" onClick={() => warn("Turn-taking can defer fresh input. Compare the overlapping lanes.")}>
                  Which mode can consider a correction while speaking? Turn-based.
                </button>
                <button
                  type="button"
                  onClick={() =>
                    complete("Correct. Overlap allows fresh input during output; it does not guarantee a correct response.")
                  }
                >
                  Which mode can consider a correction while speaking? Full-duplex.
                </button>
              </div>
              <p className="ssk-mlab__muted">Each cell is a fictional event step, not real measured time.</p>
            </>
          ) : null}

          {current === 2 ? (
            <>
              <div className="ssk-mlab__panel">
                <div className="ssk-mlab__seq" aria-hidden="true">
                  {(
                    [
                      ["Lead", LEAD, true, "lead"],
                      ["Bass", BASS, bassOn, "bass"],
                      ["Drums", DRUMS, drumsOn, "drum"],
                    ] as const
                  ).map(([label, values, enabled, kind]) => (
                    <div className="ssk-mlab__srow" key={label}>
                      <span>
                        {label}
                        {enabled ? "" : " off"}
                      </span>
                      {values.map((value, index) => (
                        <span
                          key={`${label}-${index}`}
                          className={`ssk-mlab__beat ssk-mlab__beat--${kind}${value ? " is-on" : ""}${enabled ? "" : " is-muted"}${beat === index ? " is-active" : ""}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="ssk-mlab__toolbar">
                <button
                  type="button"
                  aria-pressed={bassOn}
                  onClick={() => {
                    const next = !bassRef.current;
                    bassRef.current = next;
                    setBassOn(next);
                    setChanged(true);
                    setAudioStatus("Accompaniment changed. Lead pattern unchanged.");
                  }}
                >
                  Bass {bassOn ? "on" : "off"}
                </button>
                <button
                  type="button"
                  aria-pressed={drumsOn}
                  onClick={() => {
                    const next = !drumsRef.current;
                    drumsRef.current = next;
                    setDrumsOn(next);
                    setChanged(true);
                    setAudioStatus("Accompaniment changed. Lead pattern unchanged.");
                  }}
                >
                  Percussion {drumsOn ? "on" : "off"}
                </button>
                <button type="button" className="ssk-mlab__primary" disabled={musicPlaying} onClick={() => void playMusic()}>
                  Play loop
                </button>
                <button
                  type="button"
                  disabled={!musicPlaying}
                  onClick={() => {
                    stopMusic();
                    setAudioStatus("Stopped.");
                  }}
                >
                  Stop
                </button>
              </div>
              <p role="status">{audioStatus}</p>
              <button
                type="button"
                disabled={!changed}
                onClick={() =>
                  complete(
                    "Mission complete. You revised accompaniment while preserving the lead pattern. This illustrates constrained editing, not a live model.",
                  )
                }
              >
                Confirm preserved melody
              </button>
            </>
          ) : null}

          {current === 3 ? (
            <ClassifyBoard
              cards={HARDWARE_CARDS}
              labels={["Allow read", "Review", "Deny"]}
              doneText="All three device requests correctly classified. Real devices need independent controls."
              onComplete={complete}
              onProgress={(text) => setFeedback({ text, tone: "idle" })}
            />
          ) : null}

          {current === 4 ? (
            <ClassifyBoard
              cards={EVIDENCE_CARDS}
              labels={["Observation", "Conjecture", "Replicated result"]}
              doneText="All evidence cards correctly classified. Strength of evidence must match strength of claims."
              onComplete={complete}
              onProgress={(text) => setFeedback({ text, tone: "idle" })}
            />
          ) : null}

          {current === 5 ? (
            <>
              <label className="ssk-mlab__field">
                Model
                <select value={modelIndex} onChange={(event) => setModelIndex(Number(event.target.value))}>
                  {MODELS.map((model, index) => (
                    <option key={model.label} value={index}>
                      {model.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="ssk-mlab__field">
                Weight precision
                <select value={bits} onChange={(event) => setBits(Number(event.target.value))}>
                  <option value={4}>4-bit (idealized)</option>
                  <option value={8}>8-bit (idealized)</option>
                  <option value={16}>16-bit (idealized)</option>
                </select>
              </label>
              <label className="ssk-mlab__field">
                Available memory budget (decimal GB)
                <input
                  type="range"
                  min={8}
                  max={256}
                  step={8}
                  value={budget}
                  onChange={(event) => setBudget(Number(event.target.value))}
                />
                <span>{budget} GB</span>
              </label>
              <div className="ssk-mlab__metrics">
                <div className="ssk-mlab__metric">
                  <small>Raw weight estimate</small>
                  <strong>{weights.toFixed(1)} GB</strong>
                  <small>
                    {MODELS[modelIndex].detail} · {bits} bit
                  </small>
                </div>
                <div className="ssk-mlab__metric">
                  <small>Budget</small>
                  <strong>{budget} GB</strong>
                  <div className="ssk-mlab__meter">
                    <span style={{ width: `${Math.min(100, (weights / budget) * 100)}%` }} />
                  </div>
                  <small>
                    {weights > budget
                      ? "Raw weights exceed budget."
                      : weights === budget
                        ? "No room for runtime overhead."
                        : "Raw estimate fits; real runtime unverified."}
                  </small>
                </div>
              </div>
              <p className="ssk-mlab__muted">
                Idealized total parameters × bits ÷ 8. Excludes scale metadata, runtime buffers, KV cache and vision
                components. No guarantee of loading.
              </p>
              <div className="ssk-mlab__options">
                <button
                  type="button"
                  onClick={() => warn("Change to Mistral Nano at 4 bit: the raw estimate alone is 47.5 GB.")}
                >
                  An MoE model with 6.7B active always fits a 16 GB device.
                </button>
                <button
                  type="button"
                  onClick={() => complete("Correct. Active compute is not the same as resident weight storage.")}
                >
                  Total weights and runtime overhead must be checked, not only active parameters.
                </button>
              </div>
            </>
          ) : null}

          {current === 6 ? (
            <>
              <div className="ssk-mlab__toolbar">
                <button type="button" aria-pressed={batch === 0} onClick={() => setBatch(0)}>
                  Batch 1
                </button>
                <button type="button" aria-pressed={batch === 1} onClick={() => setBatch(1)}>
                  Batch 2
                </button>
              </div>
              <h3>{scenario.title}</h3>
              <div className="ssk-mlab__metrics">
                {scenario.cost.map((cost, index) => (
                  <div className="ssk-mlab__metric" key={index === 0 ? "A" : "B"}>
                    <small>Workflow {index === 0 ? "A" : "B"}</small>
                    <strong>${cost}</strong>
                    <small>{scenario.wins[index]} of 10 successful</small>
                  </div>
                ))}
              </div>
              <p>Which workflow has the lower total cost per successful task?</p>
              <div className="ssk-mlab__options">
                {(["Workflow A", "Workflow B"] as const).map((label, index) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      const winner = costA < costB ? 0 : 1;
                      const explanation = `A: $${costA.toFixed(2)} per success. B: $${costB.toFixed(2)} per success.`;
                      if (index === winner) {
                        const next = solved.slice();
                        next[batch] = true;
                        setSolved(next);
                        if (next.every(Boolean)) {
                          complete(`Both batches solved. ${explanation} Evaluate quality as well as cost.`);
                        } else {
                          setFeedback({ text: `Correct. ${explanation} Now try the other batch.`, tone: "ok" });
                        }
                      } else {
                        warn(`Try again. ${explanation} Divide spend by verified successes, not attempts.`);
                      }
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="ssk-mlab__muted">
                All values are fictional USD totals and successes from 10 attempts per workflow.
              </p>
            </>
          ) : null}

          <div
            className={`ssk-mlab__feedback${feedback.tone === "ok" ? " is-ok" : ""}${feedback.tone === "warn" ? " is-warn" : ""}`}
            role="status"
          >
            {feedback.text}
          </div>

          <div className="ssk-mlab__next">
            <button type="button" disabled={current === 0} onClick={() => show(current - 1, true)}>
              Previous
            </button>
            <button
              type="button"
              className="ssk-mlab__primary"
              disabled={current === MISSIONS.length - 1}
              onClick={() => show(current + 1, true)}
            >
              Next mission
            </button>
          </div>
        </div>
      </div>

      <div className="ssk-mlab__footer">
        <p>
          <strong>Explore · Learn · Stay Ahead.</strong>
          <br />
          <span>Your mission progress is held only in this page session.</span>
        </p>
        <button type="button" onClick={resetAll}>
          Reset all missions
        </button>
      </div>
    </section>
  );
}
