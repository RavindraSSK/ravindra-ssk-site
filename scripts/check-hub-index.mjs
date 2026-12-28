/**
 * Checks the hub search index against the built site. Run after `npm run build`:
 *
 *   node scripts/check-hub-index.mjs          every href opens a built page and a real anchor
 *   node scripts/check-hub-index.mjs --tags   also lists the newest edition's topics and companies
 *
 * Needs Node 22.18 or newer, which runs the imported TypeScript as is.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

import { countFacets, highlight, isSearch, searchHub } from "../lib/hub-search.ts";
import { COMPANY_OVERRIDES, TOPIC_OVERRIDES } from "../lib/ssk-ai/topics.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const built = path.join(root, ".next/server/app");
const source = readFileSync(path.join(built, "ssk-ai/search-index.json.body"));
const data = JSON.parse(source);
const problems = [];

const zipped = gzipSync(source).length / 1000;
// It loads only when someone searches. An edition adds about 5 KB, so 200 lasts until about mid-2027.
if (zipped > 200) problems.push(`The index is ${zipped.toFixed(0)} KB gzipped; keep it under 200.`);
console.log(`Size: ${(source.length / 1000).toFixed(0)} KB, ${zipped.toFixed(0)} KB gzipped.`);

// 1. Every link opens a built page, and its anchor is there exactly once.
const pages = new Map();
const readPage = (route) => {
  if (!pages.has(route)) {
    const file = path.join(built, `${route}.html`);
    pages.set(route, existsSync(file) ? readFileSync(file, "utf8") : null);
  }
  return pages.get(route);
};
let anchors = 0;
for (const { title, href } of data.entries) {
  const [route, anchor] = href.split("#");
  const html = readPage(route);
  if (html === null) problems.push(`No page: ${href} (${title})`);
  if (html === null || !anchor) continue;
  anchors += 1;
  // Only real elements count, not the copy of the page data in <script> tags.
  const found = html.replace(/<script\b[\s\S]*?<\/script>/g, "").split(` id="${anchor}"`).length - 1;
  if (found !== 1) problems.push(`Anchor found ${found} times: ${href} (${title})`);
}
const hrefs = new Set(data.entries.map(({ href }) => href));
if (hrefs.size !== data.entries.length) problems.push("Two entries share one link.");
console.log(`Links: ${data.entries.length} entries, ${anchors} anchors, ${pages.size} pages checked.`);

// 2. Every entry has one to three known topics, and no hand correction points at nothing.
const topics = new Set(data.facets.topics.map(({ id }) => id));
const keys = new Set();
for (const { title, href, date, topics: own } of data.entries) {
  if (own.length < 1 || own.length > 3 || own.some((id) => !topics.has(id))) problems.push(`Topics of “${title}”: ${own.join(", ") || "none"}`);
  const [route, anchor] = href.split("#");
  const name = anchor ?? route.split("/").pop();
  keys.add(`${date}/${name}`);
  if (route.includes("/monthly/")) keys.add(`${route.split("/").pop()}/${name}`);
}
for (const key of [...Object.keys(TOPIC_OVERRIDES), ...Object.keys(COMPANY_OVERRIDES)]) {
  if (!keys.has(key)) problems.push(`Correction for a story that does not exist: ${key}`);
}
console.log(`Tags: ${data.facets.topics.length} topics, ${data.facets.companies.length} companies, all entries tagged.`);

// 3. Searches people actually type.
const first = (query, filters) => searchHub(data, query, filters).entries[0]?.title ?? "";
const expect = (name, ok) => ok || problems.push(`Search: ${name}`);
const spellings = ["gpt6", "gpt 6", "GPT-6"].map((query) => searchHub(data, query).entries.map(({ href }) => href).join());
expect("gpt6, gpt 6 and GPT-6 give the same results", spellings[0] !== "" && new Set(spellings).size === 1);
expect("Claude Haiku finds the Haiku story first", first("Claude Haiku").startsWith("Claude Haiku"));
expect("robotics finds a robotics headline first", /robotics/i.test(first("robotics")));
expect("antropic falls back to Anthropic", searchHub(data, "antropic").fuzzy && /anthropic/i.test(first("antropic")));
expect("exact matches are never fuzzy", !searchHub(data, "anthropic").fuzzy);
expect("accents and case are ignored", first("JALAPENO") !== "" && first("JALAPENO") === first("jalapeño"));
expect("every word must match", searchHub(data, "claude zzzz").entries.length === 0);
expect("whole editions stay out of topic filters", searchHub(data, "", { topic: "agents" }).entries.every((entry) => !entry.whole));
expect(
  "highlights cover the whole version number",
  highlight("Meet GPT-6.3 Astra", "gpt6").some(({ text, hit }) => hit && text === "GPT-6.3"),
);
const all = (query, filters) => searchHub(data, query, filters).entries;

// Words that appear only in the full text of a story still find it.
const bodyOnly = ["reinforcement learning", "quantization", "fine-tuning", "Llama", "Kimi", "vLLM", "distillation", "latency", "PyTorch", "resume", "interview"];
for (const query of bodyOnly) expect(`“${query}” finds a story`, all(query).length > 0 && !searchHub(data, query).fuzzy);
expect("resume and interview find the job market guide", ["resume", "interview"].every((query) => all(query).some(({ href }) => href.endsWith("/us-ai-job-market-guide"))));
expect(
  "a word in the full text ranks below the same word in a headline",
  all("latency").findIndex((entry) => !/latency/i.test(entry.title + entry.summary + entry.keywords)) > 0,
);

const both = all("openai vs anthropic");
expect("openai vs anthropic finds what covers both", both.length > 2 && both.every((entry) => /openai|gpt/i.test(JSON.stringify(entry)) && /anthropic|claude/i.test(JSON.stringify(entry))));
expect("a company search lists its stories before whole editions", !all("openai").slice(0, 20).some((entry) => entry.whole));
expect("december 15 finds the December 15 story first", all("december 15")[0]?.date === "2026-12-15" && !all("december 15")[0]?.whole);
expect("hugginface falls back to Hugging Face", searchHub(data, "hugginface").fuzzy && /hugging face/i.test(first("hugginface")));
expect("C++ means C++, not the letter c", all("c++").length < 10 && all("c++").every((entry) => /c\+\+/i.test(JSON.stringify(entry))));
expect("no. 18 starts with edition 18", /No\. 18\b/.test(all("no. 18")[0]?.edition ?? ""));
expect("what is an agent is a search for agents", all("what is an agent").length === all("agent").length);
expect("one letter is not a search yet", !isSearch("c") && isSearch("c++") && isSearch("ai"));
expect("a weekly story comes before its monthly recap", all("claude fable 5.2")[0]?.section === "tech-news");

// 4. Filters: the number on a filter is what it gives, and a second filter only narrows.
const kinds = { topic: "topics", company: "companies", section: "sections" };
let combinations = 0;
for (const query of ["", "claude", "latency", "zzzz"]) {
  for (const [key, facets] of Object.entries(kinds)) {
    for (const { id } of data.facets[facets]) {
      const alone = all(query, { [key]: id });
      const counts = countFacets(data, query, { [key]: id });
      for (const [other, otherFacets] of Object.entries(kinds)) {
        for (const facet of counts[otherFacets]) {
          const together = all(query, { [key]: id, [other]: facet.id }).length;
          combinations += 1;
          expect(`“${query}” ${id} + ${facet.id} shows its count`, together === facet.count);
          if (other !== key) expect(`“${query}” ${id} + ${facet.id} narrows (${alone.length} to ${together})`, together <= alone.length);
        }
      }
    }
  }
}
for (const [key, facets] of Object.entries(kinds)) {
  for (const { id, count, label } of data.facets[facets]) expect(`${label} shows its count`, all("", { [key]: id }).length === count);
}
console.log(`Search: ${bodyOnly.length} full-text words, spelling, ranking, typo and symbol cases, ${combinations} filter pairs.`);

if (process.argv.includes("--tags")) {
  const newest = data.entries.find((entry) => entry.whole && entry.section === "tech-news").href;
  for (const entry of data.entries.filter(({ href }) => href.startsWith(`${newest}#`))) {
    const name = entry.href.split("#")[1];
    console.log(`\n${entry.date}/${name}\n  ${entry.title}\n  ${entry.topics.join(", ")} | ${entry.companies.join(", ") || "no company"}`);
  }
}

if (problems.length > 0) {
  console.error(`\n${problems.length} problem${problems.length === 1 ? "" : "s"}:\n${problems.map((problem) => `- ${problem}`).join("\n")}`);
  process.exit(1);
}
console.log("All good.");
