"use client";

import { useEffect, useState } from "react";

import type { FeedbackStats } from "@/lib/feedback";

type State = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; data: FeedbackStats };

const USE_LABELS: Record<string, string> = {
  learning: "Learning",
  work: "Work",
  teaching: "Teaching",
  research: "Research",
  curious: "Just curious",
};

async function load(): Promise<State> {
  try {
    const response = await fetch("/api/feedback", { cache: "no-store" });
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      return { status: "error", message: body.error ?? "Could not load feedback." };
    }
    return { status: "ready", data: (await response.json()) as FeedbackStats };
  } catch {
    return { status: "error", message: "Could not reach the feedback endpoint." };
  }
}

function when(ts: number) {
  return new Date(ts).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** Private dashboard view of reader feedback: ratings per page, what people use it for, and notes. */
export function FeedbackPanel() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let alive = true;
    void load().then((next) => {
      if (alive) setState(next);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (state.status === "loading") return <p className="vmap-panel__empty">Loading reader feedback…</p>;
  if (state.status === "error") return <p className="vmap-panel__empty">{state.message}</p>;

  const { votes, uses, entries } = state.data;
  const notes = entries.filter((entry) => entry.comment || entry.email || entry.use);
  const totalUses = uses.reduce((sum, row) => sum + row.count, 0) || 1;

  return (
    <div className="vmap__panels feedback-dash">
      <section className="vmap-panel">
        <h2 className="vmap-panel__title">Ratings by page</h2>
        {votes.length === 0 ? (
          <p className="vmap-panel__empty">No ratings yet. They appear when readers tap 👍 or 👎 at the end of an article.</p>
        ) : (
          <ol className="vmap__rank" aria-label="Ratings by page">
            {votes.slice(0, 10).map((row) => (
              <li key={row.path}>
                <span className="vmap__rank-name" title={row.path}>{row.path}</span>
                <span className="feedback-dash__votes">
                  <span aria-label={`${row.up} useful`}>👍 {row.up}</span>
                  <span aria-label={`${row.down} not useful`}>👎 {row.down}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="vmap-panel">
        <h2 className="vmap-panel__title">What readers use it for</h2>
        {uses.length === 0 ? (
          <p className="vmap-panel__empty">No answers yet.</p>
        ) : (
          <ol className="vmap__rank" aria-label="What readers use it for">
            {uses.map((row) => (
              <li key={row.label}>
                <span className="vmap__rank-name">{USE_LABELS[row.label] ?? row.label}</span>
                <span className="vmap__rank-bar" style={{ "--share": `${(row.count / totalUses) * 100}%` } as React.CSSProperties} />
                <span className="vmap__rank-count">{row.count}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="vmap-panel vmap-panel--wide">
        <h2 className="vmap-panel__title">Reader notes</h2>
        {notes.length === 0 ? (
          <p className="vmap-panel__empty">No comments yet.</p>
        ) : (
          <ul className="feedback-dash__notes list-reset">
            {notes.slice(0, 40).map((entry) => (
              <li key={`${entry.ts}-${entry.path}`} className="feedback-dash__note">
                <p className="feedback-dash__meta">
                  {entry.vote === "up" ? "👍" : entry.vote === "down" ? "👎" : "•"} {when(entry.ts)} ·{" "}
                  {[entry.city, entry.country].filter(Boolean).join(", ") || "Unknown location"} · {entry.path}
                  {entry.use ? ` · ${USE_LABELS[entry.use] ?? entry.use}` : ""}
                </p>
                {entry.comment ? <p className="feedback-dash__comment">{entry.comment}</p> : null}
                {entry.email ? (
                  <p className="feedback-dash__email">
                    Reply: <a href={`mailto:${entry.email}?subject=${encodeURIComponent("Thanks for your SSK AI feedback")}`}>{entry.email}</a>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
