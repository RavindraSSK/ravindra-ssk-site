/**
 * Matching for the hub's stories. Pure functions with no imports, shared by the search
 * on /ssk-ai and the site-wide ⌘K dialog, so both always agree on what matches.
 */

export type HubSectionId = "tech-news" | "tech-content" | "monthly" | "tools" | "broadcast";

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
  /** The remaining distinct words of the full text, from `bodyWords()`. They match last. */
  body?: string;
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

/**
 * Letters and digits split apart, so "GPT-6", "gpt6" and "gpt 6" all read as gpt + 6.
 * "5.5" stays whole, and so do "C++" and "C#".
 */
const TOKEN = /\p{L}[\p{L}\p{M}]*(?:\+\+|#(?![\p{L}\d]))?|\d+(?:\.\d+)*/gu;
const STOP_WORDS = new Set(
  (
    "a an and or the of for in on at by from to with as is are was be it its this that about vs versus " +
    "what whats how which who why when where does do did can no"
  ).split(" "),
);
const MONTHS = "January February March April May June July August September October November December".split(" ");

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

const isNumber = (word: string) => /^\d/.test(word);

function queryWords(query: string): string[] {
  const words = tokenize(query.replace(/['’]s\b/gi, "")).map((token) => token.text);
  // "no" stays when it leads to a number: "no. 18" is an edition.
  const meaningful = words.filter((word, index) => !STOP_WORDS.has(word) || (word === "no" && isNumber(words[index + 1] ?? "")));
  return meaningful.length > 0 ? meaningful : words;
}

/** One letter is the start of a word being typed, not yet a search. */
export function isSearch(query: string) {
  return query.trim() !== "" && !/^\p{L}$/u.test(query.trim());
}

/** A single letter, and "no", mean only themselves; anything longer also matches as the start of a word. */
const isWhole = (word: string) => word.length === 1 || word === "no";
/** "robots" also finds "robot" and "robotics". */
const stem = (word: string) => (word.length >= 4 && /[^s]s$/.test(word) && word !== "news" ? word.slice(0, -1) : word);

/**
 * The distinct words of a longer text that `known` does not already hold, for
 * `HubEntry.body`. A number is kept with the word before it: "llama 4".
 */
export function bodyWords(text: string, known: string): string {
  const seen = new Set(tokenize(known).map((token) => token.text));
  const words = new Set<string>();
  let before = "";
  for (const { text: word } of tokenize(text)) {
    if (isNumber(word)) {
      if (before && !isNumber(before) && !STOP_WORDS.has(before)) words.add(`${before} ${word}`);
      else if (word.length >= 4) words.add(word);
    } else if (word.length > 1 && !STOP_WORDS.has(word) && !seen.has(word)) {
      words.add(word);
    }
    before = word;
  }
  return [...words].join(" ");
}

/** `body` starts and ends with a space, so a space before a word marks its beginning. */
function inBody(body: string, word: string, previous: string | undefined) {
  if (isNumber(word)) {
    const as = (text: string) => body.includes(` ${text} `) || body.includes(` ${text}.`);
    return previous && !isNumber(previous) && word.length < 4 ? as(`${previous} ${word}`) : as(word);
  }
  return body.includes(isWhole(word) ? ` ${word} ` : ` ${stem(word)}`);
}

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
      const reach = words[position - 1] === "no" ? 1 : NUMBER_REACH;
      tokens.forEach((token, index) => {
        if (token.text !== word && !token.text.startsWith(`${word}.`)) return;
        const near = !previous || previous.some((at) => index > at && index - at <= reach);
        // A year or a longer number stands on its own.
        if (near || word.length >= 4) found[position].push(index);
      });
      return;
    }
    if (isWhole(word)) {
      tokens.forEach((token, index) => token.text === word && found[position].push(index));
      return;
    }
    const root = stem(word);
    const next = words[position + 1];
    tokens.forEach((token, index) => {
      if (token.text.startsWith(root) || (fuzzy && closeTo(word, token.text))) {
        found[position].push(index);
        return;
      }
      // "huggingface" for "Hugging Face", and with a typo "hugginface".
      const following = tokens[index + 1];
      const joined = following && word.length > token.text.length && token.text.length > 1 ? token.text + following.text : "";
      if (joined && (joined.startsWith(word) || (fuzzy && !isNumber(following.text) && oneLetterOff(word, joined)))) {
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

type Prepared = { entry: HubEntry; title: Token[]; labels: Token[]; summary: Token[]; keywords: Token[]; body: string };

/** Splitting the entries into words takes a few milliseconds; do it once per loaded index. */
const preparedCache = new WeakMap<HubSearchData, Prepared[]>();

/** "Dec 15, 2026" is shown; "December 15" should find it too. */
function longDate({ date, dateLabel }: HubEntry) {
  const [year, month, day] = date.split("-").map(Number);
  return /\d,/.test(dateLabel) ? `${MONTHS[month - 1]} ${day} ${year}` : "";
}

function prepare(data: HubSearchData): Prepared[] {
  const cached = preparedCache.get(data);
  if (cached) return cached;
  const labels = new Map(
    [...data.facets.topics, ...data.facets.companies, ...data.facets.sections].map((facet) => [facet.id, facet.label]),
  );
  const names = (ids: readonly string[]) => ids.map((id) => labels.get(id) ?? "").join(" ");
  const prepared = data.entries.map((entry) => {
    const tags = names([...entry.companies, ...entry.topics]);
    return {
      entry,
      title: tokenize(entry.title),
      // A whole edition has the tags of all its stories, so there they count as keywords:
      // it stays findable by them, but below the stories themselves.
      labels: tokenize(`${entry.whole ? "" : tags} ${names([entry.section])}`),
      summary: tokenize(entry.summary),
      keywords: tokenize(`${entry.edition} ${entry.dateLabel} ${longDate(entry)} ${entry.whole ? tags : ""} ${entry.keywords}`),
      body: ` ${entry.body ?? ""} `,
    };
  });
  preparedCache.set(data, prepared);
  return prepared;
}

/** Title beats company and topic, then summary, then keywords, then the body. 0 = some word is missing. */
function score(item: Prepared, words: readonly string[], fuzzy: boolean) {
  const title = findWords(item.title, words, fuzzy);
  const labels = findWords(item.labels, words, fuzzy);
  const summary = findWords(item.summary, words, fuzzy);
  const keywords = findWords(item.keywords, words, fuzzy);
  let total = 0;
  for (let index = 0; index < words.length; index += 1) {
    if (title[index].length > 0) total += 16;
    // A story about robots outranks one that only shares the "Hardware & Robotics" topic.
    else if (labels[index].length > 0) total += summary[index].length > 0 || keywords[index].length > 0 ? 10 : 8;
    else if (summary[index].length > 0) total += 4;
    else if (keywords[index].length > 0) total += 2;
    // Body words must be spelled right, even when a typo is forgiven elsewhere.
    else if (inBody(item.body, words[index], words[index - 1])) total += 1;
    else return 0;
  }
  return total;
}

/** The last query's ranking; the results and every filter count are read from it. */
const rankedCache = new WeakMap<HubSearchData, { query: string; result: HubSearchResult }>();

/** Every match, before filters. A one-letter-off match counts only when nothing matches exactly. */
function rank(data: HubSearchData, query: string): HubSearchResult {
  const cached = rankedCache.get(data);
  if (cached?.query === query) return cached.result;

  const words = queryWords(query);
  let result: HubSearchResult = { entries: query.trim() ? [] : data.entries, fuzzy: false };
  if (words.length > 0) {
    for (const fuzzy of [false, true]) {
      const entries = prepare(data)
        .map((item) => ({ entry: item.entry, value: score(item, words, fuzzy) }))
        .filter(({ value }) => value > 0)
        // The index is newest first, a weekly story before its monthly recap, and sort() is stable.
        .sort((a, b) => b.value - a.value || Number(a.entry.whole ?? false) - Number(b.entry.whole ?? false))
        .map(({ entry }) => entry);
      result = { entries, fuzzy: fuzzy && entries.length > 0 };
      if (entries.length > 0) break;
    }
  }
  rankedCache.set(data, { query, result });
  return result;
}

/**
 * Whole editions carry the tags of all their stories, so they show up only for a query,
 * or when a section is the only filter. That way another filter can only narrow a list.
 */
function select(entries: readonly HubEntry[], query: string, { topic, company, section }: HubFilters) {
  const wholeToo = query.trim() !== "" || Boolean(section && !topic && !company);
  return entries.filter(
    (entry) =>
      (wholeToo || !entry.whole) &&
      (!topic || entry.topics.includes(topic)) &&
      (!company || entry.companies.includes(company)) &&
      (!section || entry.section === section),
  );
}

/** Filtered and ranked. Without a query the index order (newest first) is kept. */
export function searchHub(data: HubSearchData, query: string, filters: HubFilters = {}): HubSearchResult {
  const { entries, fuzzy } = rank(data, query);
  return { entries: select(entries, query, filters), fuzzy };
}

/** How many results each filter would leave, given the query and the other filters. */
export function countFacets(data: HubSearchData, query: string, filters: HubFilters = {}): HubFacets {
  const { entries } = rank(data, query);
  const recount = (facets: readonly HubFacet[], key: keyof HubFilters) =>
    facets.map((facet) => ({ ...facet, count: select(entries, query, { ...filters, [key]: facet.id }).length }));
  return {
    topics: recount(data.facets.topics, "topic"),
    companies: recount(data.facets.companies, "company"),
    sections: recount(data.facets.sections, "section"),
  };
}

/** Edition titles start with "SSK AI:", which says nothing inside the hub. For display only. */
export const displayTitle = (title: string) => title.replace(/^SSK AI(?: Week \d+)?: /, "");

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
