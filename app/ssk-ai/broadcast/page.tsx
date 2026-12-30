import type { Metadata } from "next";
import Link from "next/link";
import { Radio, Headphones, Video, FileText } from "lucide-react";
import { BROADCAST_PATH, episodeDate, episodePath, getBroadcastEpisodes, getVisibleProgrammes, programmeName, timeLabel } from "@/lib/ssk-ai/broadcast/episodes";
import styles from "./broadcast.module.css";

const episodes = getBroadcastEpisodes();
const programmes = getVisibleProgrammes();
export const metadata: Metadata = {
  title: "SSK AI Broadcast",
  description: "Independent AI news briefings, original presenters and verified sources from SSK AI Hub.",
  alternates: { canonical: BROADCAST_PATH },
  robots: episodes.length ? { index: true, follow: true } : { index: false, follow: true },
};

export default function BroadcastHome() {
  const latest = episodes[0];
  return (
    <main id="main-content" className="page-shell ssk-page hub-page">
      <div className={`container ${styles.shell}`}>
        <section className={`hub-field ${styles.hero}`}>
          <div>
            <p className={styles.kicker}><Radio size={18} aria-hidden="true" /> SSK AI Hub</p>
            <h1>AI Broadcast</h1>
            <p className={styles.subtitle}>AI news, presented. Understand what changed, why it matters and what to watch next.</p>
            {latest ? <Link className={styles.button} href={episodePath(latest.slug)}>Watch or listen to the latest episode</Link> :
              <p className={styles.status}>Preparing our first edition. No episodes have been published yet.</p>}
          </div>
          <div className={styles.identity}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ssk-ai/2026-12-22/ssk-logo.png" alt="SSK AI Hub" width="140" height="140" />
            <div aria-hidden="true" className={styles.wave}>{Array.from({ length: 23 }, (_, i) => <span key={i} style={{ height: `${12 + (i * 19 % 42)}px` }} />)}</div>
          </div>
        </section>
        <section aria-labelledby="programmes" className={styles.section}>
          <h2 id="programmes" className="hub-heading">{programmes.length > 1 ? "Programmes" : "First programme"}</h2>
          <div className={styles.programmes}>
            {programmes.map((p) => <article key={p.id} className={styles.programme}><p className={styles.kicker}>{p.duration}</p><h3>{p.name}</h3><p>{p.description}</p></article>)}
          </div>
        </section>
        <section aria-labelledby="episodes" className={styles.section}>
          <h2 id="episodes" className="hub-heading">Episodes</h2>
          {episodes.length ? <ul className="list-reset">{episodes.map((e) => <li key={e.slug} className={styles.episode}>
            <div><p className={styles.kicker}>{programmeName(e.programme)} · {episodeDate(e.publishedAt)} · {timeLabel(e.audio.durationSeconds)}</p><h3><Link href={episodePath(e.slug)}>{e.title}</Link></h3><p>{e.summary}</p></div>
            <Headphones size={24} aria-hidden="true" />
          </li>)}</ul> : <div className={styles.empty}><p>The archive will contain only reviewed, published broadcasts.</p><Link href="/ssk-ai/tech-news">Read the latest weekly AI news</Link></div>}
        </section>
        <section className={styles.section} aria-labelledby="standards">
          <h2 id="standards" className="hub-heading">Editorial standards</h2>
          <div className={styles.standards}>
            <div><FileText aria-hidden="true" /><p>Original scripts, linked primary sources and clear corrections.</p></div>
            <div><Headphones aria-hidden="true" /><p>Audio, transcripts and chapter navigation for accessible listening.</p></div>
            <div><Video aria-hidden="true" /><p>AI-generated presenter and illustrative footage will be disclosed.</p></div>
          </div>
        </section>
      </div>
    </main>
  );
}
