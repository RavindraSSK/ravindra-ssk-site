"use client";

import { Bookmark, Headphones, Pause, Play, Square, History } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import { landingLine } from "@/components/ssk-ai/reading-links";
import { emptyLibrary, librarySnapshot, parseLibrary, subscribeLibrary, updateReading, type ReadingPosition } from "@/lib/ssk-ai/reading-library";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const readingArea = () => document.querySelector<HTMLElement>("[data-reading]");
const hasSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const noopSubscribe = () => () => {};
const serverSpeech = () => false;

function geometry(area: HTMLElement, ids: readonly string[]) {
  const line = landingLine() + 48;
  const rect = area.getBoundingClientRect();
  const start = rect.top + scrollY - line;
  const distance = Math.max(0, rect.height - (innerHeight - line));
  const bottom = rect.bottom + scrollY;
  const anchors = ids.flatMap((id) => {
    const element = document.getElementById(id);
    return element && area.contains(element) && element.getClientRects().length
      ? [{ id, top: element.getBoundingClientRect().top + scrollY }] : [];
  }).sort((a, b) => a.top - b.top);
  return { line, start, distance, bottom, anchors };
}

function capture(ids: readonly string[]): ReadingPosition | undefined {
  const area = readingArea();
  if (!area) return;
  const { line, start, distance, bottom, anchors } = geometry(area, ids);
  if (!distance || scrollY < start || scrollY + line > bottom) return;
  const fraction = clamp((scrollY - start) / distance);
  // Arriving at the cover should never erase a previous reading position.
  if (fraction < 0.015) return;
  const index = anchors.findLastIndex((anchor) => anchor.top <= scrollY + line);
  const anchor = anchors[index];
  const end = anchors[index + 1]?.top ?? bottom;
  return {
    anchor: anchor?.id ?? "",
    within: anchor && end > anchor.top ? clamp((scrollY + line - anchor.top) / (end - anchor.top)) : 0,
    fraction,
  };
}

function resume(position: ReadingPosition, ids: readonly string[]) {
  const area = readingArea();
  if (!area) return;
  const { line, start, distance, bottom, anchors } = geometry(area, ids);
  const index = anchors.findIndex((anchor) => anchor.id === position.anchor);
  const anchor = anchors[index];
  const end = anchors[index + 1]?.top ?? bottom;
  const target = anchor ? anchor.top + position.within * (end - anchor.top) - line : start + position.fraction * distance;
  window.scrollTo({ top: Math.max(0, Math.min(start + distance, target)), behavior: "instant" });
}

/** Split long blocks to avoid browsers dropping an excessively long speech utterance. */
function speechChunks() {
  const area = readingArea();
  if (!area) return [];
  const selector = "h2,h3,h4,p,li,dt,dd,figcaption";
  const words = [...area.querySelectorAll<HTMLElement>(selector)]
    .filter((element) => element.getClientRects().length && !element.closest("form,button,[aria-hidden='true'],.sr-only,[hidden],details:not([open])") && !element.querySelector(selector))
    .map((element) => element.innerText.trim()).filter(Boolean).join(" ").split(/\s+/);
  const chunks: string[] = [];
  let chunk = "";
  for (const word of words) {
    if (chunk && chunk.length + word.length + 1 > 220) { chunks.push(chunk); chunk = ""; }
    chunk += (chunk ? " " : "") + word;
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}

type AudioStatus = "idle" | "playing" | "paused" | "finished" | "error";

function ListenToArticle() {
  const supported = useSyncExternalStore(noopSubscribe, hasSpeech, serverSpeech);
  const [status, setStatus] = useState<AudioStatus>("idle");
  const [rate, setRate] = useState("1");
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [inView, setInView] = useState(true);
  const panel = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const index = useRef(0);
  const chunks = useRef<string[]>([]);
  const owned = useRef(false);
  const currentUtterance = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const target = panel.current;
    if (!target || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [supported]);

  useEffect(() => {
    const stop = () => {
      run.current += 1;
      if (owned.current && hasSpeech()) window.speechSynthesis.cancel();
      owned.current = false;
      currentUtterance.current = null;
    };
    window.addEventListener("pagehide", stop);
    return () => { window.removeEventListener("pagehide", stop); stop(); };
  }, []);

  const cancel = () => {
    run.current += 1;
    if (owned.current && hasSpeech()) window.speechSynthesis.cancel();
    owned.current = false;
    currentUtterance.current = null;
  };

  const speak = (speed: number, restart = false) => {
    if (!hasSpeech()) return;
    cancel();
    if (restart) {
      chunks.current = speechChunks();
      index.current = 0;
    }
    const token = run.current;
    if (!chunks.current.length) { setStatus("error"); return; }
    const next = () => {
      if (token !== run.current) return;
      if (index.current >= chunks.current.length) {
        owned.current = false;
        currentUtterance.current = null;
        setStatus("finished");
        setProgress({ current: chunks.current.length, total: chunks.current.length });
        return;
      }
      const utterance = new SpeechSynthesisUtterance(chunks.current[index.current]);
      utterance.lang = "en-US";
      utterance.rate = speed;
      utterance.onend = () => {
        if (token !== run.current) return;
        index.current += 1;
        next();
      };
      utterance.onerror = () => {
        if (token !== run.current) return;
        owned.current = false;
        currentUtterance.current = null;
        setStatus("error");
      };
      setProgress({ current: index.current + 1, total: chunks.current.length });
      owned.current = true;
      currentUtterance.current = utterance;
      try { window.speechSynthesis.speak(utterance); } catch { owned.current = false; setStatus("error"); }
    };
    setStatus("playing");
    next();
  };

  const pause = () => { cancel(); setStatus("paused"); };
  const stop = () => { cancel(); index.current = 0; setStatus("idle"); setProgress({ current: 0, total: 0 }); };
  const active = status === "playing" || status === "paused";
  const playPause = () => status === "playing" ? pause() : speak(Number(rate), status !== "paused");

  if (!supported) return null;
  return (
    <div className="hub-reader-audio" ref={panel}>
      <div className="hub-reader-controls">
        <button type="button" className="hub-reader-button" onClick={playPause}>
          {status === "playing" ? <Pause size={18} aria-hidden="true" /> : status === "paused" ? <Play size={18} aria-hidden="true" /> : <Headphones size={18} aria-hidden="true" />}
          {status === "playing" ? "Pause listening" : status === "paused" ? "Resume listening" : "Listen to article"}
        </button>
        {active ? <>
          <button type="button" className="hub-reader-button hub-reader-icon" aria-label="Stop listening" onClick={stop}><Square size={17} aria-hidden="true" /></button>
          <label className="hub-reader-speed">Speed
            <select value={rate} onChange={(event) => {
              const speed = event.target.value;
              setRate(speed);
              if (status === "playing") speak(Number(speed));
            }}>
              {["0.75", "1", "1.25", "1.5", "2"].map((speed) => <option key={speed} value={speed}>{speed}×</option>)}
            </select>
          </label>
        </> : null}
      </div>
      <p className="hub-reader-audio__note" role="status">
        {status === "error" ? "Audio could not play on this browser. Try again or read the article below." :
          status === "finished" ? "Finished listening." : active ? `Audio: ${Math.round((progress.current - 1) / Math.max(progress.total, 1) * 100)}% · ${status === "paused" ? "Paused" : "Playing"}` :
          "Uses your browser’s text-to-speech voice."}
      </p>
      {active && !inView ? <div className="hub-reader-mini" aria-label="Article audio controls">
        <span>{status === "paused" ? "Audio paused" : "Listening"}</span>
        <button type="button" className="hub-reader-button" aria-label={status === "playing" ? "Pause article audio" : "Resume article audio"} onClick={playPause}>{status === "playing" ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}</button>
        <button type="button" className="hub-reader-button" aria-label="Stop article audio" onClick={stop}><Square size={18} aria-hidden="true" /></button>
      </div> : null}
    </div>
  );
}

export function ReaderTools({ title, section, anchors }: { title: string; section: string; anchors: readonly string[] }) {
  const path = usePathname();
  const article = useMemo(() => ({ path, title, section }), [path, title, section]);
  const raw = useSyncExternalStore(subscribeLibrary, librarySnapshot, emptyLibrary);
  const entries = useMemo(() => parseLibrary(raw), [raw]);
  const entry = entries.find((item) => item.path === path);
  const [note, setNote] = useState("");

  useEffect(() => {
    let pending: ReadingPosition | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;
    const flush = () => {
      if (timer) clearTimeout(timer);
      timer = undefined;
      if (pending) { updateReading(article, { position: pending }); pending = undefined; }
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const position = capture(anchors);
        if (!position) return;
        pending = position;
        if (timer) clearTimeout(timer);
        timer = setTimeout(flush, 500);
      });
    };
    const onPageHide = () => { pending = capture(anchors) ?? pending; flush(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", onPageHide);
    // Resume only on an explicit link from the reading library; a normal article visit is left alone.
    const url = new URL(window.location.href);
    let launch = 0;
    if (url.searchParams.get("resume") === "1") {
      const previous = parseLibrary(librarySnapshot()).find((item) => item.path === path)?.position;
      url.searchParams.delete("resume");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      if (previous) launch = requestAnimationFrame(() => resume(previous, anchors));
    }
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(launch);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", onPageHide);
      flush();
    };
  }, [article, anchors, path]);

  return (
    <div className="hub-reader-tools hub-needs-js">
      <div className="hub-reader-controls">
        <button type="button" className="hub-reader-button" aria-pressed={entry?.saved ?? false} onClick={() => {
          const saved = !entry?.saved;
          setNote(updateReading(article, { saved }) ? (saved ? "Saved to your reading list." : "Removed bookmark.") : "Could not save on this browser.");
        }}>
          <Bookmark size={18} fill={entry?.saved ? "currentColor" : "none"} aria-hidden="true" />
          {entry?.saved ? "Saved" : "Save article"}
        </button>
        {entry?.position && entry.position.fraction < 0.98 ? (
          <button type="button" className="hub-reader-button" onClick={() => resume(entry.position!, anchors)}>
            <History size={18} aria-hidden="true" /> Resume reading · {Math.round(entry.position.fraction * 100)}%
          </button>
        ) : null}
        {entry ? <Link className="hub-reader-button" href="/ssk-ai#reader-library-title">Reading list</Link> : null}
      </div>
      <ListenToArticle />
      <p className="hub-reader-note" role="status">{note}</p>
    </div>
  );
}
