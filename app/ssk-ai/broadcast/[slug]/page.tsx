import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BROADCAST_PATH, episodeDate, episodePath, getBroadcastEpisode, getBroadcastEpisodes, programmeName, timeLabel } from "@/lib/ssk-ai/broadcast/episodes";
import styles from "../broadcast.module.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return getBroadcastEpisodes().map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const episode = getBroadcastEpisode((await params).slug);
  if (!episode) return { title: "Broadcast not found", robots: { index: false } };
  return { title: episode.title, description: episode.summary, alternates: { canonical: episodePath(episode.slug) } };
}
export default async function EpisodePage({ params }: Props) {
  const e = getBroadcastEpisode((await params).slug);
  if (!e) notFound();
  return (
    <main id="main-content" className="page-shell ssk-page hub-page">
      <div className={`container ${styles.shell} ${styles.detail}`}>
        <Link href={BROADCAST_PATH}>All broadcasts</Link>
        <header><p className={styles.kicker}>{programmeName(e.programme)} · {episodeDate(e.publishedAt)}</p><h1>{e.title}</h1><p>{e.summary}</p><p>{e.presenter} · {e.disclosure}</p></header>
        {e.video && <section aria-label="Video edition">
          <video controls playsInline preload="metadata" poster={e.poster?.url} style={{ aspectRatio: `${e.video.width} / ${e.video.height}`, maxWidth: `calc(min(80vh, 720px) * ${e.video.width / e.video.height})` }}><source src={e.video.url} type={e.video.mime}/>{e.captions && <track kind="captions" src={e.captions.url} srcLang={e.captions.language} label={e.captions.language} default/>}</video>
        </section>}
        <section aria-label="Audio edition"><h2>Listen</h2><audio controls preload="metadata"><source src={e.audio.url} type={e.audio.mime}/></audio><p><a href={e.audio.url}>Open audio file</a> · {timeLabel(e.audio.durationSeconds)}</p></section>
        <nav aria-label="Broadcast chapters"><h2>Chapters</h2><ol>{e.chapters.map(c=><li key={c.id}><a href={`#${c.id}`}>{timeLabel(c.startSeconds)} · {c.title}</a></li>)}</ol></nav>
        <section aria-label="Transcript"><h2>Transcript and sources</h2>{e.chapters.map(c=><article id={c.id} key={c.id}><h3>{c.title}</h3><p>{c.narration}</p>{c.sourceIds.length>0 && <ul>{c.sourceIds.map(id=>{const s=e.sources[id];return s ? <li key={id}><a href={s.url}>{s.title}</a> — {s.publisher}</li> : null;})}</ul>}</article>)}</section>
        {e.corrections.length>0 && <section><h2>Corrections</h2><ul>{e.corrections.map(c=><li key={c.at}>{episodeDate(c.at)}: {c.note}</li>)}</ul></section>}
      </div>
    </main>
  );
}
