import { getMonthKey, getMonthlyIssues, getMonthlyPath, isEditorialImageAvailable } from "@/lib/ssk-ai";
import { NOVEMBER_PATH } from "@/lib/ssk-ai/standalone-pages";
import { novemberIntro, novemberTitle } from "./november-2026";

/**
 * The Monthly Reviews archive: one entry per month, newest first. August–October come
 * straight from their existing `SskAiIssue` records (titles, art, counts unchanged);
 * November 2026 is the native review with the interactive replay.
 */
export type MonthlyArchiveEntry = {
  /** "2026-11" */
  month: string;
  /** "November 2026" */
  label: string;
  title: string;
  path: string;
  datePublished: string;
  summary: string;
  /** The review's own first paragraph, for when it leads the page. */
  intro: string;
  stats: readonly { value: string; label: string }[];
  art: { src: string; width: number; height: number; alt: string } | null;
  /** What the review comes with, as search keywords. */
  badges: readonly string[];
  /** Its interactive replay, when it has one; linked while it is the latest review. */
  replay?: string;
};

/** Branded November artwork (exact SSK monogram composited). Rendered only once the files exist. */
export const NOVEMBER_ART = {
  hero: {
    src: "/ssk-ai/monthly/2026-11/00-november-2026-month-review-horizontal.webp",
    width: 1600,
    height: 900,
    alt: "November 2026 SSK AI Hub editorial illustration of model modules passing through an evaluation workbench, with calendar, cost and quality symbols.",
  },
  overview: {
    src: "/ssk-ai/monthly/2026-11/03-november-2026-overview.webp",
    width: 1600,
    height: 1180,
    alt: "Four weekly editions, 30 calendar entries, 26 distinct weekly stories and 10 selected developments grouped into model choices, visual experiences, reliable agents and multimodal search; three additional business and safety developments.",
  },
  social: {
    src: "/ssk-ai/monthly/2026-11/02-november-2026-social-1200x630.webp",
    width: 1200,
    height: 630,
    alt: "November 2026: Which AI Is Actually Worth Using? — SSK AI Hub Month in Review.",
  },
} as const;

export function availableArt<T extends { src: string }>(art: T): T | null {
  return isEditorialImageAvailable(art.src) ? art : null;
}

export const NOVEMBER_STATS = [
  { value: "4", label: "weekly editions" },
  { value: "30", label: "calendar entries" },
  { value: "26", label: "distinct weekly stories" },
  { value: "10", label: "selected developments" },
] as const;

function monthLabel(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function getMonthlyArchive(): MonthlyArchiveEntry[] {
  const november: MonthlyArchiveEntry = {
    month: "2026-11",
    label: "November 2026",
    title: `November 2026: ${novemberTitle}`,
    path: NOVEMBER_PATH,
    datePublished: "2026-12-01",
    summary: novemberIntro[0],
    intro: novemberIntro[0],
    stats: NOVEMBER_STATS,
    art: availableArt(NOVEMBER_ART.hero),
    badges: ["Interactive replay", "AI Model Finder"],
    replay: `${NOVEMBER_PATH}#replay`,
  };

  const older = getMonthlyIssues().map((issue): MonthlyArchiveEntry => {
    const month = getMonthKey(issue);
    const art = issue.hero ?? issue.socialImage;
    return {
      month,
      label: monthLabel(month),
      title: issue.cardTitle,
      path: getMonthlyPath(issue),
      datePublished: issue.datePublished,
      summary: issue.theme,
      intro: issue.monthly?.intro[0] ?? issue.theme,
      stats: issue.monthly?.atAGlance ?? [],
      art: art && isEditorialImageAvailable(art.src) ? { src: art.src, width: art.width, height: art.height, alt: art.alt } : null,
      badges: ["Month in review"],
    };
  });

  return [november, ...older].sort((a, b) => b.month.localeCompare(a.month));
}

/** The neighbouring reviews of a month, for previous/next navigation. */
export function getMonthlyNeighbours(month: string) {
  const archive = getMonthlyArchive();
  const index = archive.findIndex((entry) => entry.month === month);
  return {
    newer: index > 0 ? archive[index - 1] : undefined,
    older: index >= 0 && index < archive.length - 1 ? archive[index + 1] : undefined,
  };
}
