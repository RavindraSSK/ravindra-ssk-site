/**
 * Compares the reading times on the built pages with the words a reader sees there: headings,
 * captions, tables, diagrams and labs as they are on arrival, without folded sources.
 * Run after `npm run build`:
 *
 *   node scripts/check-reading-times.mjs
 *
 * Tech Content states its author's own times, so it is left out.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WORDS_PER_MINUTE = 230;
const VOID = new Set("area br col hr img input link meta source track wbr".split(" "));

const built = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.next/server/app/ssk-ai");
if (!existsSync(built)) throw new Error("Run `npm run build` first.");
const pages = ["tech-news", "monthly"].flatMap((folder) =>
  readdirSync(path.join(built, folder))
    .filter((file) => file.endsWith(".html"))
    .map((file) => path.join(built, folder, file)),
);

/** Words of the text column: all of them, and those that stay in the short version. */
function count(html) {
  const text = html.slice(html.indexOf('data-reading=""'));
  const open = [];
  let all = 0;
  let short = 0;
  for (const [, close, tag, attributes, words] of text.matchAll(/<(\/?)([a-z][a-z0-9]*)\b([^>]*)>([^<]*)/gi)) {
    if (close) {
      // The column itself has no opening tag here: its end is the end of the text.
      if (open.length === 0) break;
      open.pop();
    } else if (!VOID.has(tag) && !attributes.endsWith("/")) {
      const inDetails = open.at(-1)?.tag === "details";
      const hidden = /class="[^"]*\bsr-only\b|aria-hidden="true"|data-open-story/.test(attributes) || (inDetails && tag !== "summary") || tag === "script";
      open.push({ tag, hidden, folded: attributes.includes("data-more") });
    }
    if (open.some(({ hidden }) => hidden)) continue;
    const found = words.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word.replace(/&#?\w+;/g, ""))).length;
    all += found;
    if (!open.some(({ folded }) => folded)) short += found;
  }
  return { all, short };
}

let wrong = 0;
let checked = 0;
for (const file of pages) {
  const html = readFileSync(file, "utf8").replace(/<!-- -->/g, "");
  if (!html.includes('data-reading=""')) continue;
  const { all, short } = count(html);
  const stated = [
    ["full", Number(html.match(/(\d+)\u00a0min\u00a0read/)?.[1]), all],
    ["short", Number(html.match(/data-version="short"[^>]*><strong>[^<]*<\/strong> <span>(\d+)/)?.[1]), short],
  ];
  for (const [version, says, words] of stated) {
    if (Number.isNaN(says)) {
      if (version === "full") wrong += 1;
      continue;
    }
    checked += 1;
    const minutes = words / WORDS_PER_MINUTE;
    if (Math.abs(minutes - says) <= 1) continue;
    wrong += 1;
    console.error(`${path.basename(file, ".html")} says ${says} min (${version}), but has ${words} words, ${minutes.toFixed(1)} min.`);
  }
}
if (wrong > 0) process.exit(1);
console.log(`${checked} reading times on ${pages.length} pages match their text.`);
