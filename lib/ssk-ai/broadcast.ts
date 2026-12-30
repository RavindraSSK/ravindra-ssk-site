import { plain } from "./prose";
import type { SskAiIssue, StoryCopy } from "./types";

export const BROADCAST_ROOT = "/ssk-ai/tech-news/broadcast";
export const broadcastPath = (slug: string) => `${BROADCAST_ROOT}/${slug}`;
export const INTRO_AUDIO = "/ssk-ai/audio/broadcast-intro.mp3";

export const MODES = [
  { id: "headlines", label: "Headlines", detail: "Every headline in order" },
  { id: "briefing", label: "Quick briefing", detail: "Headlines and the lead paragraphs" },
  { id: "detailed", label: "Detailed news", detail: "News, analysis and published updates" },
] as const;

export type BroadcastMode = (typeof MODES)[number]["id"];
export type BulletinStory = { id: string; headline: string; href: string; briefing: string[]; detailed: string[] };
export type Bulletin = { period: string; editionNumber: number; sourcePath: string; stories: BulletinStory[] };
export type SpokenSegment = { chapter: number; text: string; heading: string };

const paragraphs = (copy?: StoryCopy) => (typeof copy === "string" ? [copy] : copy ?? []).map(plain).filter(Boolean);

/** Republishes only the already-published editorial copy, never a generated factual summary. */
export function buildBulletin(issue: SskAiIssue, sourcePath: string): Bulletin {
  const stories: BulletinStory[] = (issue.stories ?? []).map((story) => {
    const news = paragraphs(story.whatHappened);
    const updates = (story.updates ?? []).flatMap((update) => [plain(update.heading), ...paragraphs(update.body)]);
    return {
      id: story.id,
      headline: plain(story.headline),
      href: `${sourcePath}#${story.id}`,
      briefing: [...news.slice(0, 1), ...updates],
      detailed: [...news, ...updates, ...paragraphs(story.whatsActuallyNew), ...paragraphs(story.whyItMatters)],
    };
  });
  for (const brief of issue.briefs?.items ?? []) {
    const body = paragraphs(brief.body);
    stories.push({ id: brief.id, headline: plain(brief.title), href: `${sourcePath}#${brief.id}`, briefing: body.slice(0, 1), detailed: body });
  }
  return { period: issue.edition.periodLabel, editionNumber: issue.edition.number, sourcePath, stories };
}

/** Short utterances avoid browser speech engines silently stopping on long passages. */
export function chunkSpeech(text: string, limit = 220): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let current = "";
  for (const word of words) {
    if (current && current.length + word.length + 1 > limit) { chunks.push(current); current = ""; }
    current += (current ? " " : "") + word;
  }
  if (current) chunks.push(current);
  return chunks;
}

export function storyCopy(story: BulletinStory, mode: BroadcastMode) {
  return mode === "headlines" ? [] : story[mode];
}

export function segmentsFor(bulletin: Bulletin, mode: BroadcastMode): SpokenSegment[] {
  const segments: SpokenSegment[] = [];
  const add = (chapter: number, heading: string, text: string) =>
    chunkSpeech(text).forEach((each) => segments.push({ chapter, heading, text: each }));
  add(-1, "Opening", `Welcome to S S K AI Hub. This is your AI news broadcast, covering ${bulletin.period}. Here are the top stories from our published weekly edition.`);
  bulletin.stories.forEach((story, index) => {
    add(index, story.headline, `Story ${index + 1}. ${story.headline}`);
    for (const paragraph of storyCopy(story, mode)) add(index, story.headline, paragraph);
  });
  add(bulletin.stories.length, "Closing", "Thanks for listening to S S K AI Hub. Read the full edition for sources and further analysis. Stay curious, stay ahead.");
  return segments;
}

export const minutesFor = (segments: readonly SpokenSegment[]) =>
  Math.max(1, Math.ceil(segments.reduce((sum, segment) => sum + segment.text.split(/\s+/).length, 0) / 150));
