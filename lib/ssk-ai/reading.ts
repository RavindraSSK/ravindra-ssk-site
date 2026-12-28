/**
 * What the reading pages work out from the text: reading times, and the entries of the
 * contents list.
 */
import { Children, Fragment, isValidElement, type ReactNode } from "react";

import { plain } from "./prose";
import type { SskAiStory, StoryBlockLabels } from "./types";

const WORDS_PER_MINUTE = 230;

/** Below this the short version is not worth a choice. */
const WORTH_MINUTES = 4;

const wordCount = (text: string) => text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

const minutes = (words: number) => Math.max(1, Math.round(words / WORDS_PER_MINUTE));

/** What an interactive only shows after an answer, and what is not text. */
const NOT_SHOWN = new Set(["id", "storyId", "kind", "icon", "color", "href", "fileName", "explanation", "feedback", "detail", "buildText", "skipText", "changedStatus"]);
/** One of these shows at a time. */
const ONE_AT_A_TIME = new Set(["questions", "paths", "modes"]);
/** Labels an interactive writes itself: buttons, units, headings of its fields. */
const OWN_LABELS = 25;
/** Interactives that write almost nothing of their own around their data. */
const FEW_LABELS = 5;
const PLAIN_KINDS = new Set(["decision-check", "comparison-bars", "shared-memory"]);
/** The Mission Lab's missions are part of the component; this is its first screen. */
const MISSION_LAB_WORDS = 150;

/** Words an interactive shows before the reader touches it. */
function dataWords(value: unknown): number {
  if (typeof value === "string") return wordCount(plain(value));
  if (Array.isArray(value)) return value.reduce<number>((sum, each) => sum + dataWords(each), 0);
  if (value === null || typeof value !== "object") return 0;
  return Object.entries(value).reduce((sum, [key, inner]) => {
    if (NOT_SHOWN.has(key)) return sum;
    return sum + dataWords(ONE_AT_A_TIME.has(key) && Array.isArray(inner) ? inner[0] : inner);
  }, 0);
}

type Props = { children?: ReactNode; className?: string; "aria-hidden"?: unknown; "data-more"?: unknown; "data-open-story"?: unknown };

/**
 * The words of a part of a page, as a reader sees it on arrival: headings, captions, tables,
 * diagrams and labs count, folded sources do not. It walks the elements themselves, so a new
 * kind of block counts without being named here. `scripts/check-reading-times.mjs` compares
 * the result with the built pages.
 */
function wordsIn(node: ReactNode, skipFolded: boolean): number {
  if (typeof node === "string" || typeof node === "number") return wordCount(String(node));
  if (Array.isArray(node)) return node.reduce<number>((sum, each) => sum + wordsIn(each, skipFolded), 0);
  if (!isValidElement<Props>(node)) return 0;
  const { type, props } = node;
  const inside = () => wordsIn(props.children, skipFolded);

  if (typeof type === "string") {
    if (props["aria-hidden"] || props.className?.includes("sr-only") || "data-open-story" in props) return 0;
    if (skipFolded && "data-more" in props) return 0;
    // Only the line that opens it shows.
    if (type === "details") return wordsIn(Children.toArray(props.children)[0], skipFolded);
    return inside();
  }
  if (type === Fragment) return inside();
  if (typeof type !== "function") return 0;
  if ((type as { $$typeof?: symbol }).$$typeof !== Symbol.for("react.client.reference")) {
    return wordsIn((type as (props: unknown) => ReactNode)(props), skipFolded);
  }
  // A client component: a link or picture with its children, or an interactive with its data.
  const { block, lab, quiz, checklist, experiment } = props as Record<string, unknown>;
  const data = block ?? lab ?? quiz ?? checklist ?? experiment;
  if (!data) return inside();
  const { kind } = data as { kind?: string };
  const labels = kind && PLAIN_KINDS.has(kind) ? FEW_LABELS : OWN_LABELS;
  const ownWords = "paths" in (data as object) || !lab ? labels : MISSION_LAB_WORDS;
  return dataWords(data) + ownWords;
}

export const minutesOf = (text: ReactNode) => minutes(wordsIn(text, false));

/** Reading times of a weekly edition; `short` only when the short version saves real time. */
export function readingTimes(text: ReactNode): { full: number; short: number | null } {
  const full = minutesOf(text);
  const short = minutes(wordsIn(text, true));
  return { full, short: full - short >= WORTH_MINUTES ? short : null };
}

/**
 * The block that carries a story's argument: "Why it matters", or the block an edition gives
 * that name, or the takeaway. It has more weight on the page, and the short version keeps it.
 */
export function mainBlock(story: SskAiStory, labels: Pick<StoryBlockLabels, "example">): "matters" | "example" | "takeaway" | null {
  if (story.whyItMatters) return "matters";
  if (/^why it matters/i.test(labels.example)) return "example";
  return story.developerTakeaway ? "takeaway" : null;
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

/** The cover line only says the headline in fewer words. */
function sameSubject(story: SskAiStory) {
  const headline = bare(story.headline);
  const cover = bare(story.posterHeadline);
  const shared = cover.filter((word) => headline.includes(word)).length;
  return shared / Math.min(headline.length, cover.length) >= 0.5;
}

/**
 * How a story is named in a link from elsewhere: its cover line, as long as that promises
 * the headline it lands on. Otherwise the headline, after the product the cover line names.
 */
export function linkTitle(story: SskAiStory) {
  if (sameSubject(story)) return story.posterHeadline;
  const product = story.posterHeadline.match(/^([^:]+):/)?.[1];
  const named = product && bare(product).some((word) => bare(story.headline).includes(word));
  return product && !named ? `${product}: ${story.headline}` : story.headline;
}

/**
 * A story in the contents list. Its cover line becomes the second line; when that line is
 * only a shorter way to say the headline, it stands alone, and the story itself has the rest.
 */
export function storyItem(story: SskAiStory): ContentsItem {
  const item = { id: story.id, number: story.rank, group: story.sectionHeading };
  if (sameSubject(story)) return { ...item, title: story.posterHeadline };
  return { ...item, title: story.headline, note: story.posterHeadline };
}
