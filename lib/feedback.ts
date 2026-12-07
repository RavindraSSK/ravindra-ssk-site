/**
 * Reader feedback, stored in the same Redis-compatible REST store as visits.
 *
 * What is kept: page path, 👍/👎, an optional "what do you use it for" choice, an optional
 * comment, an optional email the reader typed themselves, and the country/city from the
 * edge. Never the IP or user agent. See /privacy.
 */
import { pipeline, type VisitTally } from "@/lib/visits";

const VOTES_KEY = "feedback:votes"; // "path|up" / "path|down" → count
const USES_KEY = "feedback:uses"; // use → count
const STAGES_KEY = "feedback:stages"; // career stage → count
const LOG_KEY = "feedback:log"; // JSON rows, newest first
const LOG_MAX = 500;

export const FEEDBACK_USES = ["learning", "work", "teaching", "research", "curious"] as const;
export type FeedbackUse = (typeof FEEDBACK_USES)[number];
/** Career stage instead of age: more useful for this site, and no birth dates or minors' ages collected. */
export const FEEDBACK_STAGES = ["student", "early-career", "professional", "educator", "researcher"] as const;
export type FeedbackStage = (typeof FEEDBACK_STAGES)[number];
export type FeedbackVote = "up" | "down";

export type FeedbackEntry = {
  ts: number;
  path: string;
  vote?: FeedbackVote;
  use?: FeedbackUse;
  stage?: FeedbackStage;
  comment?: string;
  email?: string;
  country?: string;
  city?: string;
};

export type FeedbackStats = {
  votes: Array<{ path: string; up: number; down: number }>;
  uses: VisitTally[];
  stages: VisitTally[];
  entries: FeedbackEntry[];
};

export async function recordVote(path: string, vote: FeedbackVote, where: { country?: string; city?: string }) {
  const entry: FeedbackEntry = { ts: Date.now(), path, vote, ...where };
  return pipeline([
    ["HINCRBY", VOTES_KEY, `${path}|${vote}`, "1"],
    ["LPUSH", LOG_KEY, JSON.stringify(entry)],
    ["LTRIM", LOG_KEY, "0", String(LOG_MAX - 1)],
  ]);
}

export async function recordNote(entry: FeedbackEntry) {
  const commands = [
    ["LPUSH", LOG_KEY, JSON.stringify(entry)],
    ["LTRIM", LOG_KEY, "0", String(LOG_MAX - 1)],
  ];
  if (entry.use) commands.unshift(["HINCRBY", USES_KEY, entry.use, "1"]);
  if (entry.stage) commands.unshift(["HINCRBY", STAGES_KEY, entry.stage, "1"]);
  return pipeline(commands);
}

/**
 * Fixed-window limit per hashed visitor: at most `max` feedback posts per hour. The key
 * holds a salted hash, never the address.
 */
export async function isFeedbackRateLimited(visitorKey: string, max = 12) {
  const key = `feedback:rl:${visitorKey}`;
  const results = await pipeline([
    ["INCR", key],
    ["EXPIRE", key, "3600", "NX"],
  ]);
  if (!results) return false;
  return Number(results[0]) > max;
}

export async function readFeedback(): Promise<FeedbackStats | null> {
  const results = await pipeline([
    ["HGETALL", VOTES_KEY],
    ["HGETALL", USES_KEY],
    ["LRANGE", LOG_KEY, "0", "99"],
    ["HGETALL", STAGES_KEY],
  ]);
  if (!results) return null;

  const votesByPath = new Map<string, { up: number; down: number }>();
  const flat = Array.isArray(results[0]) ? (results[0] as unknown[]) : [];
  for (let i = 0; i < flat.length - 1; i += 2) {
    const [path, vote] = String(flat[i]).split("|");
    const count = Number(flat[i + 1]) || 0;
    if (!path || (vote !== "up" && vote !== "down")) continue;
    const row = votesByPath.get(path) ?? { up: 0, down: 0 };
    row[vote] += count;
    votesByPath.set(path, row);
  }

  const tallies = (raw: unknown) => {
    const flatTally = Array.isArray(raw) ? (raw as unknown[]) : [];
    const rows: VisitTally[] = [];
    for (let i = 0; i < flatTally.length - 1; i += 2) {
      const count = Number(flatTally[i + 1]) || 0;
      if (count > 0) rows.push({ label: String(flatTally[i]), count });
    }
    return rows.sort((a, b) => b.count - a.count);
  };
  const uses = tallies(results[1]);
  const stages = tallies(results[3]);

  const entries: FeedbackEntry[] = [];
  for (const raw of Array.isArray(results[2]) ? (results[2] as unknown[]) : []) {
    try {
      const entry = JSON.parse(String(raw)) as FeedbackEntry;
      if (entry && typeof entry.ts === "number" && typeof entry.path === "string") entries.push(entry);
    } catch {
      // skip malformed rows
    }
  }

  return {
    votes: [...votesByPath.entries()]
      .map(([path, tally]) => ({ path, ...tally }))
      .sort((a, b) => b.up + b.down - (a.up + a.down)),
    uses,
    stages,
    entries,
  };
}
