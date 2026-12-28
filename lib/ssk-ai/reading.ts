/**
 * What the reading pages work out from the text: reading times, and the entries of the
 * contents list.
 */
import { proseIn } from "./prose";
import type { SskAiIssue, SskAiStory } from "./types";

const WORDS_PER_MINUTE = 230;

/** Below this the short version is not worth a choice. */
const WORTH_MINUTES = 4;

const wordCount = (text: string) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

/** Minutes to read anything made of edition copy: a string, a list, a whole section. */
export const minutesOf = (...values: unknown[]) => minutes(values.reduce<number>((sum, value) => sum + wordCount(proseIn(value)), 0));

const minutes = (words: number) => Math.max(1, Math.round(words / WORDS_PER_MINUTE));

/** The one analysis block the short version keeps under "what happened". */
export function shortBlock(story: SskAiStory): "whyItMatters" | "developerTakeaway" | null {
  if (story.whyItMatters) return "whyItMatters";
  return story.developerTakeaway ? "developerTakeaway" : null;
}

/** What the short version of a story leaves out. */
function leftOut(story: SskAiStory) {
  return [
    story.updates,
    story.whatsActuallyNew,
    story.applications,
    story.realWorldExample,
    story.beforeChangeResult,
    story.interactive,
    story.visual?.kind === "coded-diagram" ? story.visual.caption : null,
    shortBlock(story) === "whyItMatters" ? story.developerTakeaway : null,
  ];
}

/** Reading times of a weekly edition; `short` only when the short version saves real time. */
export function readingTimes(issue: SskAiIssue): { full: number; short: number | null } {
  const stories = issue.stories ?? [];
  const words = wordCount(
    proseIn([
      issue.opening,
      issue.relatedReading,
      // The same line twice (`posterHeadline` is the contents entry) and folded sources are not read twice.
      stories.map((story) => ({ ...story, posterHeadline: null, source: null })),
      issue.readingList,
      issue.briefs?.heading,
      issue.briefs?.items.map((brief) => ({ ...brief, source: null })),
      issue.closingSections,
      issue.biggerPicture,
      issue.projectsIntro,
      issue.projects,
    ]),
  );
  const saved = wordCount(proseIn(stories.map(leftOut)));
  const full = minutes(words);
  const short = minutes(words - saved);
  return { full, short: full - short >= WORTH_MINUTES ? short : null };
}

/** One line of the contents list, and the ring that stands for it. */
export type ContentsItem = {
  /** Anchor on the page. */
  id: string;
  title: string;
  /** A second, quieter line. */
  note?: string;
  /** Position among the stories; anything without one comes after them. */
  number?: number;
  /** Heading of the group that starts here. */
  group?: string;
};

const bare = (text: string) =>
  text
    .toLowerCase()
    .replace(/['’]s?\b/g, "")
    .split(/[^\p{L}\p{N}.]+/u)
    .filter((word) => word.length > 1);

/**
 * A story in the contents list. Its cover line becomes the second line; when that line is
 * only a shorter way to say the headline, it stands alone, and the story itself has the rest.
 */
export function storyItem(story: SskAiStory): ContentsItem {
  const item = { id: story.id, number: story.rank, group: story.sectionHeading };
  const headline = bare(story.headline);
  const cover = bare(story.posterHeadline);
  const shared = cover.filter((word) => headline.includes(word)).length;
  if (shared / Math.min(headline.length, cover.length) >= 0.5) return { ...item, title: story.posterHeadline };
  return { ...item, title: story.headline, note: story.posterHeadline };
}
