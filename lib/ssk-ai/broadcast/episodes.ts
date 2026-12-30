/**
 * Independent SSK AI Broadcast editorial contract. Only explicitly approved
 * releases belong in this public registry; drafts and raw evidence stay private.
 */
export const BROADCAST_PATH = "/ssk-ai/broadcast";
export const PROGRAMMES = [
  { id: "flash", name: "AI News Flash", description: "One important development, explained in under a minute.", duration: "30–60 sec" },
  { id: "bulletin", name: "AI Bulletin", description: "A presenter-led briefing on the most important AI developments.", duration: "3–5 min" },
  { id: "weekly", name: "AI Weekly", description: "A curated weekly roundup with context and practical takeaways.", duration: "5–8 min" },
  { id: "explained", name: "AI Explained", description: "A focused explanation of a technology, research idea or tool.", duration: "6–10 min" },
] as const;

export type ProgrammeId = (typeof PROGRAMMES)[number]["id"];
/** The programme we launch with. Others appear on the page once they have a published episode. */
export const LAUNCH_PROGRAMME: ProgrammeId = "flash";
export type Source = { title: string; url: string; publisher: string; accessedAt: string };
export type Chapter = { id: string; title: string; startSeconds: number; narration: string; sourceIds: string[] };
export type Media = { url: string; mime: string; durationSeconds: number; bytes: number; sha256: string; rights: string };
/** Pixel size, so a vertical News Flash and a widescreen bulletin both keep their shape. */
export type Video = Media & { width: number; height: number };
/** Who signed off, and when. A name in this file is a record; merging the pull request is the actual approval. */
export type SignOff = { by: string; at: string };
/** Media sign-off lists the SHA-256 of each file that was checked, so a re-render needs a new sign-off. */
export type Approval = { editorial: SignOff; media: SignOff & { sha256: string[] } };
export type BroadcastEpisode = {
  slug: string; title: string; summary: string; programme: ProgrammeId;
  language: string; publishedAt: string; modifiedAt?: string;
  presenter: string; disclosure: string; topics: string[];
  audio: Media; video?: Video; poster?: { url: string; alt: string; rights: string };
  captions?: { url: string; language: string };
  chapters: Chapter[]; sources: Record<string, Source>;
  corrections: { at: string; note: string }[];
  status: "published"; approval: Approval;
};

// The CI fixture replaces what is between these two markers. Keep them.
/* registry:start */
const episodes: readonly BroadcastEpisode[] = [];
/* registry:end */
export const getBroadcastEpisodes = () => [...episodes].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
export const getVisibleProgrammes = () =>
  PROGRAMMES.filter((p) => p.id === LAUNCH_PROGRAMME || episodes.some((e) => e.programme === p.id));
export const getBroadcastEpisode = (slug: string) => episodes.find((e) => e.slug === slug);
export const episodePath = (slug: string) => `${BROADCAST_PATH}/${slug}`;
export const programmeName = (id: ProgrammeId) => PROGRAMMES.find((p) => p.id === id)?.name ?? id;
export function episodeDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "America/Chicago" }).format(new Date(iso));
}
export function timeLabel(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

/** Validate the public registry before shipping. File bytes and playback are separate media checks. */
export function validateEpisodes(records: readonly BroadcastEpisode[]): string[] {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const safeId = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
  const iso = (value: string) => /^\d{4}-\d{2}-\d{2}T.*Z$/.test(value) && Number.isFinite(Date.parse(value));
  const safeUrl = (value: string) => /^\/(?!\/)[^\\]*$/.test(value) || /^https:\/\/[^\s]+$/.test(value);
  for (const e of records) {
    const fail = (message: string) => errors.push(`${e.slug}: ${message}`);
    if (!safeId(e.slug) || slugs.has(e.slug)) fail("invalid or duplicate slug");
    slugs.add(e.slug);
    if (e.status !== "published") fail("not approved for publication");
    const released = Date.parse(e.modifiedAt ?? e.publishedAt);
    for (const stage of ["editorial", "media"] as const) {
      const signOff = e.approval?.[stage];
      if (!signOff?.by?.trim() || !iso(signOff.at ?? "")) fail(`${stage} approval needs a name and date`);
      else if (Date.parse(signOff.at) > released) fail(`${stage} approval is dated after release`);
    }
    if (e.modifiedAt && Date.parse(e.approval?.editorial?.at ?? "") <= Date.parse(e.publishedAt)) fail("a revision needs a new editorial approval");
    const approved = [...(e.approval?.media?.sha256 ?? [])].sort();
    const current = [e.audio, ...(e.video ? [e.video] : [])].map((m) => m.sha256).sort();
    if (approved.join() !== current.join()) fail("media approval does not match the current files");
    if (!e.title.trim() || !e.summary.trim() || !e.presenter.trim() || !e.disclosure.trim()) fail("incomplete editorial metadata");
    if (!PROGRAMMES.some((p) => p.id === e.programme) || !e.language.trim()) fail("invalid programme or language");
    if (!iso(e.publishedAt) || (e.modifiedAt && (!iso(e.modifiedAt) || Date.parse(e.modifiedAt) < Date.parse(e.publishedAt)))) fail("invalid publication or revision date");
    for (const m of [e.audio, ...(e.video ? [e.video] : [])]) {
      if (!safeUrl(m.url) || !Number.isFinite(m.durationSeconds) || m.durationSeconds <= 0 || !Number.isSafeInteger(m.bytes) || m.bytes <= 0 || !/^[a-f0-9]{64}$/.test(m.sha256) || !m.rights.trim()) fail("invalid media metadata");
    }
    if (e.audio.mime !== "audio/mpeg" || (e.video && e.video.mime !== "video/mp4")) fail("unexpected media type");
    if (e.video && ![e.video.width, e.video.height].every((n) => Number.isSafeInteger(n) && n > 0)) fail("video needs its width and height");
    if (e.video && (!e.captions || !safeUrl(e.captions.url))) fail("video requires captions");
    if (e.poster && (!safeUrl(e.poster.url) || !e.poster.alt.trim() || !e.poster.rights.trim())) fail("invalid poster");
    if (e.topics.length < 1 || e.topics.length > 3) fail("expected one to three hub topics");
    const chapters = new Set<string>();
    let previous = -1;
    if (!e.chapters.length) fail("missing transcript chapters");
    for (const c of e.chapters) {
      if (!safeId(c.id) || chapters.has(c.id) || !c.narration.trim() || !c.title.trim()) fail("invalid transcript chapter");
      chapters.add(c.id);
      if (!Number.isFinite(c.startSeconds) || c.startSeconds < 0 || c.startSeconds <= previous || c.startSeconds >= e.audio.durationSeconds) fail("invalid chapter timing");
      previous = c.startSeconds;
      for (const id of c.sourceIds) if (!Object.hasOwn(e.sources, id)) fail("missing chapter source");
    }
    for (const source of Object.values(e.sources)) {
      if (!source.title.trim() || !source.publisher.trim() || !/^https:\/\/[^\s]+$/.test(source.url) || !iso(source.accessedAt)) fail("invalid source metadata");
    }
    if (!Object.keys(e.sources).length || !e.chapters.some((c) => c.sourceIds.length > 0)) fail("no source-linked chapter");
  }
  return errors;
}

// Runs in every build, including Vercel's, so an unapproved record cannot deploy.
const problems = validateEpisodes(episodes);
if (problems.length) throw new Error(`Broadcast registry is not ready to publish:\n${problems.join("\n")}`);
