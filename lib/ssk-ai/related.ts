/**
 * Links from a story to other editions' stories on the same subject, worked out at build
 * time. The bar is high on purpose: a story without a clear match shows nothing.
 *
 * Two stories belong together when
 *   1. their headlines name the same product line (LINES below); a broad line, such as
 *      Copilot, also needs two topics in common, or
 *   2. they share a company, a topic and a distinctive word of their headlines.
 *
 * `node scripts/list-related.mjs` prints the result for every story. Read it after adding
 * an edition; correct a missed pair with `also`, and a wrong word with COMMON.
 */
import type { HubEntry } from "@/lib/hub-search";
import { getIssuePath, getWeeklyIssues, type SskAiIssue } from "@/lib/ssk-ai";
import { getHubIndex } from "./hub-index";
import { linkTitle } from "./reading";

export type RelatedStory = { title: string; href: string; dateLabel: string; when: "earlier" | "since" };

/**
 * Product lines a headline or cover line can name. `also` adds stories, by "<date>/<anchor>",
 * that are about the product without naming it there.
 */
const LINES: readonly { match: RegExp; also?: readonly string[]; broad?: true }[] = [
  { match: /\bGPT-6(\.\d)? (Astra|Sol|Luna|Terra)\b/ },
  { match: /\bGemini [\d.]+ (Flash|Argon|Carbon|Hydrogen|Neon)\b|\bGemini Helium\b/ },
  { match: /\b(Fable|Mythos)\b/ },
  { match: /\bClaude (Opus|Sonnet|Haiku) \d|\bClaude \d/ },
  { match: /\bGemini [\d.]+ Live\b|\bGPT-Live\b|\bDuplex\b/ },
  { match: /\bGemini( [\d.]+)? Transcribe\b/ },
  { match: /\bMAI Transcribe\b|\bMicrosoft audio\b/ },
  { match: /\bImages 2\.\d/ },
  { match: /\bNano Banana\b/ },
  { match: /\bGenie \d/ },
  { match: /\bWeatherNext\b/, also: ["2026-08-06/weathernext-cyclones"] },
  { match: /\bNVIDIA PAIR\b/ },
  { match: /\bQwen/ },
  { match: /\bMuse\b/, broad: true, also: ["2026-08-05/meta-muse-code"] },
  { match: /\bDeepSeek\b/, broad: true },
  { match: /\bCopilot\b/, broad: true },
  { match: /\bAgent (Skills|Plugins)\b/ },
  { match: /\bModel Hardware Standard\b/, also: ["2026-08-27/anthropic-mhs"] },
  { match: /\bClaude\b.*\b(physics|biomolecular|quantum|Conjectures)\b/ },
  { match: /\bDaybreak\b|\bGPT-6 Cyber\b/ },
  { match: /\bNemotron\b/, also: ["2026-08-11/nvidia-lightning-switchyard", "2026-10-23/nemotron-bolt-e4b"] },
  { match: /\bOpenAI mathematics\b/, also: ["2026-09-08/navier-stokes-proof-claim"] },
];

const MAX_LINKS = 2;
/** A word in more headlines than this is a theme of the year, not a subject. */
const MAX_HEADLINES = 4;

/** Headline words that say nothing about the subject. Names of makers count as companies already. */
const COMMON = new Set(
  "alibaba amazon anthropic chatgpt claude cloudflare deepmind deepseek gemini github google meta microsoft mistral muse nvidia openai qwen windows about access across after agent agentic agents again around assisted available based before behind better bigger brings build builds built could cheaper compute context controlled controls conversation data decisions design developer developers different down each efficiency enters every evidence faster finished first foundation from frontier generation gets gives harness hits infrastructure inside intelligence interface into just keep keeps launches layer live local long loop makes meets model models more moves multimodal native need needs next only open opens other over part party pipeline preview proof puts reach reaches real reasoning release research running scene scientific science self service shows small smaller something specialized starts stop targets task test than that their them these this through time together tool tools trains turns under update updates useful using version video visual weight weights what when where which while whole with without work workflow workflows world worlds your".split(" "),
);

type Subject = {
  issue: string;
  /** How the link reads. */
  title: string;
  entry: HubEntry;
  /** Which LINES it belongs to. */
  lines: ReadonlySet<number>;
  /** The product names those lines found, such as "Carbon". */
  names: ReadonlySet<string>;
  words: ReadonlySet<string>;
};

const lower = (text: string) => text.toLowerCase();
const wordsOf = (text: string) =>
  (lower(text).replace(/['’]s?\b/g, "").match(/\p{L}[\p{L}\p{N}]*/gu) ?? []).filter((word) => word.length > 3 && !COMMON.has(word));

let cached: ReadonlyMap<string, Subject> | null = null;

/** Every weekly story, by its link. */
function subjects() {
  if (cached) return cached;
  const index = new Map(getHubIndex().map((entry) => [entry.href, entry]));
  const all = new Map<string, Subject>();
  for (const issue of getWeeklyIssues()) {
    for (const story of issue.stories ?? []) {
      const entry = index.get(`${getIssuePath(issue)}#${story.id}`);
      if (!entry) continue;
      const lines = new Set<number>();
      const names = new Set<string>();
      LINES.forEach(({ match, also }, line) => {
        const found = [story.headline, story.posterHeadline].flatMap((text) => text.match(new RegExp(match, "g")) ?? []);
        if (found.length > 0 || also?.includes(`${story.date}/${story.id}`)) lines.add(line);
        for (const name of found) for (const word of name.match(/[A-Z][a-z]+/g) ?? []) names.add(word);
      });
      all.set(entry.href, { issue: issue.slug, title: linkTitle(story), entry, lines, names, words: new Set(wordsOf(`${story.headline} ${story.posterHeadline}`)) });
    }
  }
  cached = all;
  return all;
}

const shared = <T>(a: ReadonlySet<T>, b: ReadonlySet<T>) => [...a].filter((value) => b.has(value)).length;

/** How closely two stories belong together; 0 when they do not. */
function closeness(a: Subject, b: Subject, headlines: (word: string) => number) {
  const topics = a.entry.topics.filter((id) => b.entry.topics.includes(id)).length;
  const line = [...a.lines].some((id) => b.lines.has(id) && (!LINES[id].broad || topics > 1));
  if (line) return 10 + shared(a.names, b.names);
  const company = a.entry.companies.some((id) => b.entry.companies.includes(id));
  if (!company || topics === 0) return 0;
  return [...a.words].filter((word) => b.words.has(word) && headlines(word) <= MAX_HEADLINES).length;
}

export function getRelatedStories(issue: SskAiIssue, id: string): RelatedStory[] {
  const all = subjects();
  const story = all.get(`${getIssuePath(issue)}#${id}`);
  if (!story) return [];
  const headlines = (word: string) => [...all.values()].filter(({ words }) => words.has(word)).length;
  const days = (other: Subject) => Math.abs(Date.parse(other.entry.date) - Date.parse(story.entry.date));

  return [...all.values()]
    .filter((other) => other.issue !== story.issue)
    .map((other) => ({ other, score: closeness(story, other, headlines) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || days(a.other) - days(b.other))
    .slice(0, MAX_LINKS)
    .map(({ other }) => other)
    .sort((a, b) => a.entry.date.localeCompare(b.entry.date))
    .map(({ title, entry: { href, dateLabel, date } }) => ({ title, href, dateLabel, when: date < story.entry.date ? "earlier" : "since" }));
}
