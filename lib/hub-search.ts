/**
 * Matching for the hub's stories. Pure functions with no imports, shared by the search
 * on /ssk-ai and the site-wide ⌘K dialog, so both always agree on what matches.
 */

export type HubSectionId = "tech-news" | "tech-content" | "monthly" | "tools";

export type HubEntry = {
  title: string;
  /** Deep link; stories and briefs carry their in-page anchor. */
  href: string;
  section: HubSectionId;
  /** ISO date, used for sorting. */
  date: string;
  dateLabel: string;
  /** "Weekly No. 19", "October 2026 review", "Career guide"… */
  edition: string;
  summary: string;
  /** Ids; labels come from the facets. */
  topics: readonly string[];
  companies: readonly string[];
  /** Words that match but are not shown. */
  keywords: string;
  /** A whole edition or monthly review, as opposed to one story in it. */
  whole?: boolean;
};

export type HubFacet = { id: string; label: string; count: number };
export type HubFacets = { topics: HubFacet[]; companies: HubFacet[]; sections: HubFacet[] };
/** What /ssk-ai/search-index.json serves. */
export type HubSearchData = { entries: HubEntry[]; facets: HubFacets };

export type HubFilters = { topic?: string; company?: string; section?: string };
export type HubSearchResult = { entries: HubEntry[]; /** True when only a one-letter-off match was found. */ fuzzy: boolean };

type Token = { text: string; start: number; end: number };

/** Letters and digits split apart, so "GPT-6", "gpt6" and "gpt 6" all read as gpt + 6. "5.5" stays whole. */
const TOKEN = /\p{L}[\p{L}\p{M}]*|\d+(?:\.\d+)*/gu;
const STOP_WORDS = new Set(["a", "an", "and", "the", "of", "for", "in", "on", "to", "with", "is", "are", "about"]);

const fold = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

function tokenize(value: string): Token[] {
  return [...value.normalize("NFC").matchAll(TOKEN)].map((match) => ({
    text: fold(match[0]),
    start: match.index,
    end: match.index + match[0].length,
  }));
}

function queryWords(query: string): string[] {
  const words = tokenize(query.replace(/['’]s\b/gi, "")).map((token) => token.text);
  const meaningful = words.filter((word) => !STOP_WORDS.has(word));
  return meaningful.length > 0 ? meaningful : words;
}

const isNumber = (word: string) => /^\d/.test(word);
/** "robots" also finds "robot" and "robotics". */
const stem = (word: string) => (word.length >= 4 && /[^s]s$/.test(word) && word !== "news" ? word.slice(0, -1) : word);

/** At most one letter added, missing, wrong, or swapped with its neighbour. */
function oneLetterOff(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA -= 1;
    endB -= 1;
  }
  const left = a.slice(start, endA);
  const right = b.slice(start, endB);
  if (left.length <= 1 && right.length <= 1) return true;
  return left.length === 2 && right.length === 2 && left[0] === right[1] && left[1] === right[0];
}

function closeTo(word: string, token: string) {
  if (word.length < 5 || token.length < 4) return false;
  if (oneLetterOff(word, token)) return true;
  // Still typing: compare with the same stretch of a longer word.
  return token.length > word.length + 1 && [0, 1, -1].some((shift) => oneLetterOff(word, token.slice(0, word.length + shift)));
}

/** A version number has to sit near the word it was typed after: "claude 5.5" finds "Claude Haiku 5.5". */
const NUMBER_REACH = 3;

/** For each query word, the text tokens it matches. An empty list means the word is not there. */
function findWords(tokens: readonly Token[], words: readonly string[], fuzzy: boolean): number[][] {
  const found: number[][] = words.map(() => []);
  words.forEach((word, position) => {
    if (isNumber(word)) {
      const previous = position > 0 && !isNumber(words[position - 1]) ? found[position - 1] : null;
      tokens.forEach((token, index) => {
        if (token.text !== word && !token.text.startsWith(`${word}.`)) return;
        const near = !previous || previous.some((at) => index > at && index - at <= NUMBER_REACH);
        // A year or a longer number stands on its own.
        if (near || word.length >= 4) found[position].push(index);
      });
      return;
    }
    const root = stem(word);
    const next = words[position + 1];
    tokens.forEach((token, index) => {
      if (token.text.startsWith(root) || (fuzzy && closeTo(word, token.text))) {
        found[position].push(index);
        return;
      }
      // "huggingface" for "Hugging Face".
      const following = tokens[index + 1];
      if (following && word.length > token.text.length && token.text.length > 1 && (token.text + following.text).startsWith(word)) {
        found[position].push(index, index + 1);
      } else if (next && !isNumber(next) && word.length > 1 && token.text.startsWith(word + next)) {
        // "open ai" for "OpenAI".
        found[position].push(index);
      }
    });
    // The second half of a pair typed apart ("deep seek") counts where the joined word was found.
    const before = words[position - 1];
    if (before && !isNumber(before)) {
      tokens.forEach((token, index) => {
        if (token.text.startsWith(before + word) && !found[position].includes(index)) found[position].push(index);
      });
    }
  });
  return found;
}

type Prepared = { entry: HubEntry; title: Token[]; labels: Token[]; summary: Token[]; keywords: Token[] };

/** Splitting 240 entries into words takes a few milliseconds; do it once per loaded index. */
const preparedCache = new WeakMap<HubSearchData, Prepared[]>();

function prepare(data: HubSearchData): Prepared[] {
  const cached = preparedCache.get(data);
  if (cached) return cached;
  const labels = new Map(
    [...data.facets.topics, ...data.facets.companies, ...data.facets.sections].map((facet) => [facet.id, facet.label]),
  );
  const name = (id: string) => labels.get(id) ?? "";
  const prepared = data.entries.map((entry) => ({
    entry,
    title: tokenize(entry.title),
    labels: tokenize([...entry.companies, ...entry.topics, entry.section].map(name).join(" ")),
    summary: tokenize(entry.summary),
    keywords: tokenize(`${entry.edition} ${entry.dateLabel} ${entry.keywords}`),
  }));
  preparedCache.set(data, prepared);
  return prepared;
}

/** Title beats company and topic, which beat the summary, which beats the rest. 0 = some word is missing. */
function score(item: Prepared, words: readonly string[], fuzzy: boolean) {
  const title = findWords(item.title, words, fuzzy);
  const labels = findWords(item.labels, words, fuzzy);
  const summary = findWords(item.summary, words, fuzzy);
  const keywords = findWords(item.keywords, words, fuzzy);
  let total = 0;
  for (let index = 0; index < words.length; index += 1) {
    if (title[index].length > 0) total += 8;
    // A story about robots outranks one that only shares the "Hardware & Robotics" topic.
    else if (labels[index].length > 0) total += summary[index].length > 0 || keywords[index].length > 0 ? 5 : 4;
    else if (summary[index].length > 0) total += 2;
    else if (keywords[index].length > 0) total += 1;
    else return 0;
  }
  return total;
}

function passes(entry: HubEntry, filters: HubFilters) {
  return (
    (!filters.topic || entry.topics.includes(filters.topic)) &&
    (!filters.company || entry.companies.includes(filters.company)) &&
    (!filters.section || entry.section === filters.section)
  );
}

/**
 * Filtered and ranked. Without a query the index order (newest first) is kept. Whole
 * editions show up only for a query or a section, and after stories that match as well.
 */
export function searchHub(data: HubSearchData, query: string, filters: HubFilters = {}): HubSearchResult {
  const words = queryWords(query);
  const wholeToo = words.length > 0 || Boolean(filters.section);
  const pool = prepare(data).filter(({ entry }) => passes(entry, filters) && (wholeToo || !entry.whole));
  if (words.length === 0) return { entries: query.trim() ? [] : pool.map(({ entry }) => entry), fuzzy: false };

  for (const fuzzy of [false, true]) {
    const ranked = pool
      .map((item) => ({ entry: item.entry, value: score(item, words, fuzzy) }))
      .filter(({ value }) => value > 0)
      // The index is already newest first and sort() is stable, so ties stay in date order.
      .sort((a, b) => b.value - a.value || Number(a.entry.whole ?? false) - Number(b.entry.whole ?? false));
    if (ranked.length > 0) return { entries: ranked.map(({ entry }) => entry), fuzzy };
  }
  return { entries: [], fuzzy: false };
}

/**
 * What the hub home lists before anyone searches: single stories only, without the ones
 * the lead edition above already shows.
 */
export function earlierStories(entries: readonly HubEntry[], leadPath?: string): HubEntry[] {
  return entries.filter((entry) => !entry.whole && !(leadPath && entry.href.startsWith(`${leadPath}#`)));
}

export type TextPart = { text: string; hit: boolean };

/** Splits text into matched and unmatched parts, for <mark>. */
export function highlight(text: string, query: string, fuzzy = false): TextPart[] {
  const words = queryWords(query);
  if (words.length === 0) return [{ text, hit: false }];
  const source = text.normalize("NFC");
  const tokens = tokenize(source);
  const hits = [...new Set(findWords(tokens, words, fuzzy).flat())].sort((a, b) => a - b);
  const parts: TextPart[] = [];
  let cursor = 0;
  for (const index of hits) {
    const { start, end } = tokens[index];
    // Join neighbours such as "GPT" and "6" across their hyphen or space.
    if (parts.length > 0 && parts[parts.length - 1].hit && /^[\s-]?$/.test(source.slice(cursor, start))) {
      parts[parts.length - 1].text += source.slice(cursor, end);
      cursor = end;
      continue;
    }
    if (start > cursor) parts.push({ text: source.slice(cursor, start), hit: false });
    parts.push({ text: source.slice(start, end), hit: true });
    cursor = end;
  }
  if (cursor < source.length) parts.push({ text: source.slice(cursor), hit: false });
  return parts;
}
