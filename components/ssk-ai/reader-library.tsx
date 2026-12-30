"use client";

import Link from "next/link";
import { Bookmark, History, X } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";

import { clearReadingHistory, emptyLibrary, librarySnapshot, parseLibrary, subscribeLibrary, updateReading } from "@/lib/ssk-ai/reading-library";

export function ReaderLibrary() {
  const raw = useSyncExternalStore(subscribeLibrary, librarySnapshot, emptyLibrary);
  const entries = useMemo(() => parseLibrary(raw), [raw]);
  const [note, setNote] = useState("");
  const bookmarks = entries.filter((entry) => entry.saved);
  const recent = entries.filter((entry) => entry.position && !entry.saved).slice(0, 8);
  if (!bookmarks.length && !recent.length) return null;

  return (
    <section className="container hub-reader-library" aria-labelledby="reader-library-title">
      <div className="hub-reader-library__head">
        <h2 className="hub-heading" id="reader-library-title">Your reading list</h2>
        <p>Saved on this device only.</p>
      </div>
      <div className="hub-reader-library__grid">
        {[{ label: "Bookmarks", list: bookmarks, icon: Bookmark }, { label: "Recently read", list: recent, icon: History }].map(({ label, list, icon: Icon }) => (
          <div key={label} className="hub-reader-library__group">
            <h3><Icon size={18} aria-hidden="true" /> {label}</h3>
            {list.length ? <ul className="list-reset">{list.map((entry) => {
              const canResume = entry.position && entry.position.fraction < 0.98;
              return (
                <li key={entry.path}>
                  <div>
                    <p className="hub-reader-library__section">{entry.section}</p>
                    <Link href={entry.path + (canResume ? "?resume=1" : "")}>{entry.title}</Link>
                    {entry.position ? <p className="hub-reader-library__progress">{canResume ? `Continue · ${Math.round(entry.position.fraction * 100)}%` : "Read"}</p> : null}
                  </div>
                  {entry.saved ? <button type="button" className="hub-reader-button hub-reader-icon" aria-label={"Remove bookmark: " + entry.title}
                    onClick={() => setNote(updateReading(entry, { saved: false }) ? "Bookmark removed." : "Could not remove bookmark.")}><X size={18} aria-hidden="true" /></button> : null}
                </li>
              );
            })}</ul> : <p>{label === "Bookmarks" ? "Save an article to keep it here." : "Your recent articles will appear here."}</p>}
          </div>
        ))}
      </div>
      {entries.some((entry) => entry.position) ? <button type="button" className="hub-reader-button" onClick={() => setNote(clearReadingHistory() ? "Reading history cleared. Bookmarks kept." : "Could not clear history.")}>Clear reading history</button> : null}
      <p role="status" className="hub-reader-note">{note}</p>
    </section>
  );
}
