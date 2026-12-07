"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useState, useSyncExternalStore } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";

type Vote = "up" | "down";
type Step = "ask" | "details" | "sending" | "done" | "error";

const USES: Array<[string, string]> = [
  ["learning", "Learning"],
  ["work", "Work"],
  ["teaching", "Teaching"],
  ["research", "Research"],
  ["curious", "Just curious"],
];

const STAGES: Array<[string, string]> = [
  ["student", "Student"],
  ["early-career", "Early-career"],
  ["professional", "Professional"],
  ["educator", "Educator"],
  ["researcher", "Researcher"],
];

const storageKey = (path: string) => `ssk-feedback:${path}`;
const noopSubscribe = () => () => {};

function readStoredVote(path: string): Vote | null {
  try {
    const value = window.localStorage.getItem(storageKey(path));
    return value === "up" || value === "down" ? value : null;
  } catch {
    return null;
  }
}

async function post(body: Record<string, unknown>) {
  const response = await fetch("/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.ok;
}

/**
 * End-of-article feedback: one tap 👍/👎, then two optional questions (what they use it for,
 * a comment) and an optional email for a reply. Remembers the vote per page in localStorage
 * so returning readers aren't asked again.
 */
export function ReaderFeedback({ path, noun = "edition" }: { path: string; noun?: string }) {
  const storedVote = useSyncExternalStore(
    noopSubscribe,
    () => readStoredVote(path),
    () => null,
  );
  const [vote, setVote] = useState<Vote | null>(null);
  const [step, setStep] = useState<Step>("ask");
  const [use, setUse] = useState<string>("");
  const [stage, setStage] = useState<string>("");
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");

  const castVote = async (value: Vote) => {
    setVote(value);
    setStep("details");
    try {
      window.localStorage.setItem(storageKey(path), value);
    } catch {
      /* private mode */
    }
    await post({ kind: "vote", path, vote: value }).catch(() => false);
  };

  const sendDetails = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!use && !stage && !comment.trim() && !email.trim()) {
      setStep("done");
      return;
    }
    setStep("sending");
    const ok = await post({ kind: "note", path, vote, use, stage, comment, email, website }).catch(() => false);
    setStep(ok ? "done" : "error");
  };

  if (storedVote && step === "ask") {
    return (
      <section className="reader-feedback reader-feedback--done" aria-live="polite">
        <p className="reader-feedback__title">Thanks for rating this {noun}.</p>
        <p className="reader-feedback__note">
          Want to say more? <Link href="/contact">Get in touch</Link>.
        </p>
      </section>
    );
  }

  return (
    <section className="reader-feedback" aria-labelledby={`feedback-${path}`} aria-live="polite">
      {step === "ask" ? (
        <>
          <p className="reader-feedback__title" id={`feedback-${path}`}>
            Was this {noun} useful?
          </p>
          <div className="reader-feedback__votes">
            <button type="button" className="reader-feedback__vote" onClick={() => castVote("up")}>
              <ThumbsUp size={18} aria-hidden="true" /> Yes
            </button>
            <button type="button" className="reader-feedback__vote" onClick={() => castVote("down")}>
              <ThumbsDown size={18} aria-hidden="true" /> Not really
            </button>
          </div>
        </>
      ) : null}

      {step === "details" || step === "sending" || step === "error" ? (
        <form className="reader-feedback__form" onSubmit={sendDetails}>
          <p className="reader-feedback__title" id={`feedback-${path}`}>
            {vote === "up" ? "Thanks! " : "Thanks for being honest. "}A few optional questions:
          </p>

          <fieldset className="reader-feedback__uses">
            <legend>What do you use SSK AI for?</legend>
            <div>
              {USES.map(([value, label]) => (
                <label key={value} className={`reader-feedback__chip${use === value ? " is-selected" : ""}`}>
                  <input
                    type="radio"
                    name="use"
                    value={value}
                    checked={use === value}
                    onChange={() => setUse(value)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="reader-feedback__uses">
            <legend>I&apos;m a…</legend>
            <div>
              {STAGES.map(([value, label]) => (
                <label key={value} className={`reader-feedback__chip${stage === value ? " is-selected" : ""}`}>
                  <input
                    type="radio"
                    name="stage"
                    value={value}
                    checked={stage === value}
                    onChange={() => setStage(value)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="reader-feedback__field">
            <span>{vote === "down" ? "What would have made it better?" : "Anything to add? Topics you'd like next?"}</span>
            <textarea rows={3} maxLength={1000} value={comment} onChange={(event) => setComment(event.target.value)} />
          </label>

          <label className="reader-feedback__field">
            <span>Email (optional, only if you&apos;d like a reply)</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={120}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          {/* Honeypot: hidden from people, irresistible to bots. */}
          <label className="reader-feedback__hp" aria-hidden="true">
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
          </label>

          <div className="reader-feedback__actions">
            <button type="submit" className="button button--primary" disabled={step === "sending"}>
              {step === "sending" ? "Sending…" : "Send feedback"}
            </button>
            <button type="button" className="reader-feedback__skip" onClick={() => setStep("done")}>
              Skip
            </button>
          </div>
          {step === "error" ? (
            <p className="reader-feedback__error">Couldn’t send just now. Please try again in a moment.</p>
          ) : null}
          <p className="reader-feedback__note">
            Stored with your country and city, never your IP address. <Link href="/privacy">Privacy</Link>
          </p>
        </form>
      ) : null}

      {step === "done" ? (
        <>
          <p className="reader-feedback__title">Thank you — this helps shape the next {noun}.</p>
          <p className="reader-feedback__note">
            Know someone who’d find it useful? Share it below.
          </p>
        </>
      ) : null}
    </section>
  );
}
