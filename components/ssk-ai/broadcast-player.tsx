"use client";

import Link from "next/link";
import { Headphones, Pause, Play, SkipBack, SkipForward, Square, Volume2, Radio } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { INTRO_AUDIO, MODES, minutesFor, segmentsFor, storyCopy, type BroadcastMode, type Bulletin } from "@/lib/ssk-ai/broadcast";
import styles from "./broadcast-player.module.css";

type Status = "idle" | "playing" | "paused" | "finished" | "error";
const supported = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const noSubscribe = () => () => {};
const unavailable = () => false;

export function BroadcastPlayer({ bulletin }: { bulletin: Bulletin }) {
  const canSpeak = useSyncExternalStore(noSubscribe, supported, unavailable);
  const [mode, setMode] = useState<BroadcastMode>("briefing");
  const [status, setStatus] = useState<Status>("idle");
  const [cursor, setCursor] = useState(0);
  const [rate, setRate] = useState("1");
  const [music, setMusic] = useState(true);
  const [note, setNote] = useState("");
  const audio = useRef<HTMLAudioElement>(null);
  const current = useRef(0);
  const token = useRef(0);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const segments = useMemo(() => segmentsFor(bulletin, mode), [bulletin, mode]);
  const segment = segments[Math.min(cursor, segments.length - 1)];
  const active = status === "playing" || status === "paused";

  useEffect(() => {
    const element = audio.current;
    const cleanup = () => {
      token.current += 1;
      if (utterance.current && supported()) window.speechSynthesis.cancel();
      utterance.current = null;
      element?.pause();
    };
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) { current.current = 0; setCursor(0); setStatus("idle"); }
    };
    window.addEventListener("pagehide", cleanup);
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("pagehide", cleanup);
      window.removeEventListener("pageshow", onShow);
      cleanup();
    };
  }, []);

  const cancel = () => {
    token.current += 1;
    if (utterance.current && supported()) window.speechSynthesis.cancel();
    utterance.current = null;
    audio.current?.pause();
  };

  const play = (index: number, opening = false, speed = Number(rate)) => {
    if (!canSpeak) return;
    cancel();
    const generation = token.current;
    setNote("");
    if (opening && music && audio.current) {
      const element = audio.current;
      element.currentTime = 0;
      element.volume = 0.5;
      // Start music and voice in the same user gesture; browsers may otherwise block audio.
      element.play().catch(() => {
        if (generation === token.current) setNote("Intro music could not play. The spoken bulletin continues.");
      });
    }
    const next = (i: number) => {
      if (generation !== token.current) return;
      if (i >= segments.length) {
        utterance.current = null;
        audio.current?.pause();
        setCursor(segments.length);
        setStatus("finished");
        return;
      }
      current.current = i;
      setCursor(i);
      const line = new SpeechSynthesisUtterance(segments[i].text);
      line.lang = "en-US";
      line.rate = speed;
      line.onend = () => next(i + 1);
      line.onerror = () => {
        if (generation !== token.current) return;
        utterance.current = null;
        audio.current?.pause();
        setStatus("error");
      };
      utterance.current = line;
      try { window.speechSynthesis.speak(line); }
      catch { utterance.current = null; audio.current?.pause(); setStatus("error"); }
    };
    setStatus("playing");
    next(index);
  };

  const pause = () => { cancel(); setStatus("paused"); };
  const stop = () => {
    cancel();
    current.current = 0;
    setCursor(0);
    setStatus("idle");
    setNote("");
  };
  const playPause = () => {
    if (status === "playing") pause();
    else if (status === "paused") play(current.current);
    else play(0, true);
  };

  const jump = (chapter: number) => {
    const index = segments.findIndex((each) => each.chapter === chapter);
    if (index >= 0) play(index);
  };

  const progress = status === "finished" ? 100 : Math.round(cursor / Math.max(1, segments.length) * 100);
  const states: Record<Status, string> = {
    idle: "Ready to listen", playing: "Playing", paused: "Paused", finished: "Broadcast complete", error: "Narration unavailable",
  };

  return (
    <div className={styles.layout}>
      <section className={`hub-field ${styles.player}`} aria-label="AI news broadcast player">
        <div className={styles.masthead}>
          {/* The owner's original logo asset, without recoloring or alteration. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ssk-ai/2026-12-22/ssk-logo.png" width="72" height="72" alt="SSK AI Hub" />
          <div>
            <p className={styles.label}><Radio size={17} aria-hidden="true" /> Weekly broadcast № {bulletin.editionNumber}</p>
            <h2>AI News Briefing</h2>
            <p>{bulletin.period}</p>
          </div>
        </div>
        <fieldset className={`${styles.modes} hub-needs-js`} disabled={active}>
          <legend>Listening mode</legend>
          {MODES.map((each) => (
            <label className={styles.mode} key={each.id} data-selected={mode === each.id}>
              <input type="radio" name="broadcast-mode" value={each.id} checked={mode === each.id} onChange={() => { stop(); setMode(each.id); }} />
              <span><strong>{each.label}</strong><small>{each.detail}</small></span>
              <span className={styles.duration}>~{minutesFor(segmentsFor(bulletin, each.id))} min</span>
            </label>
          ))}
        </fieldset>
        <div className={styles.now} aria-live="polite">
          <span>{states[status]}</span>
          <strong>{status === "idle" ? "Ready for the opening" : status === "finished" ? "Thanks for listening" : segment.heading}</strong>
        </div>
        <progress className={styles.progress} max={100} value={progress} aria-label="Broadcast progress" />
        <div className={styles.progressText}><span>{progress}% of spoken segments</span><span>{bulletin.stories.length} stories</span></div>
        <div className={`${styles.controls} hub-needs-js`}>
          <button className={styles.iconButton} type="button" aria-label="Previous story" disabled={!canSpeak || !active || segment.chapter <= -1} onClick={() => jump(segment.chapter - 1)}><SkipBack size={22} aria-hidden="true" /></button>
          <button className={styles.primary} type="button" disabled={!canSpeak} onClick={playPause}>
            {status === "playing" ? <Pause size={24} aria-hidden="true" /> : <Play size={24} aria-hidden="true" />}
            {status === "playing" ? "Pause broadcast" : status === "paused" ? "Resume broadcast" : "Play broadcast"}
          </button>
          <button className={styles.iconButton} type="button" aria-label="Next story" disabled={!canSpeak || !active || segment.chapter >= bulletin.stories.length} onClick={() => jump(segment.chapter + 1)}><SkipForward size={22} aria-hidden="true" /></button>
          <button className={styles.iconButton} type="button" aria-label="Stop broadcast" disabled={!active && status !== "error"} onClick={stop}><Square size={20} aria-hidden="true" /></button>
        </div>
        <div className={`${styles.settings} hub-needs-js`}>
          <label className={styles.speed}>Speed
            <select value={rate} onChange={(event) => {
              const speed = event.target.value;
              setRate(speed);
              if (status === "playing") play(current.current, false, Number(speed));
            }}>
              {["0.75", "1", "1.25", "1.5", "2"].map((speed) => <option key={speed} value={speed}>{speed}×</option>)}
            </select>
          </label>
          <label className={styles.music}><input type="checkbox" checked={music} disabled={active} onChange={(event) => setMusic(event.target.checked)} /><Volume2 size={18} aria-hidden="true" /> Intro music</label>
        </div>
        <audio ref={audio} src={INTRO_AUDIO} preload="none" />
        <p className={styles.disclosure} role="status">
          {status === "error" ? "Your browser could not play the voice. Try again or read the transcript." : !canSpeak ? "Speech playback is not available in this browser. The transcript is below." : note || "Automatically narrated from the published edition using your browser’s voice. Not a live broadcast."}
        </p>
        <noscript><p>Audio controls require JavaScript. The transcript and article links remain available below.</p></noscript>
      </section>
      <section className={styles.stories} aria-labelledby="broadcast-stories">
        <div className={styles.storyHead}>
          <h2 className="hub-heading" id="broadcast-stories">In this broadcast</h2>
          <Link href={bulletin.sourcePath}>Read full edition</Link>
        </div>
        <ol className="list-reset">
          {bulletin.stories.map((story, index) => (
            <li key={story.id} className={styles.story} data-current={active && segment.chapter === index ? "" : undefined}>
              <span className={styles.rank}>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3>{story.headline}</h3>
                <Link href={story.href}>Read story and sources</Link>
              </div>
              <button type="button" className={`${styles.storyPlay} hub-needs-js`} disabled={!canSpeak} aria-label={`Play story ${index + 1}: ${story.headline}`} onClick={() => jump(index)}><Headphones size={21} aria-hidden="true" /></button>
            </li>
          ))}
        </ol>
        <details className={styles.transcript}>
          <summary>Read the broadcast transcript</summary>
          {bulletin.stories.map((story) => <article key={story.id}><h3>{story.headline}</h3>{storyCopy(story, mode).map((paragraph, i) => <p key={i}>{paragraph}</p>)}</article>)}
        </details>
      </section>
    </div>
  );
}
