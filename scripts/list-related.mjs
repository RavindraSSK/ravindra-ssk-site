/**
 * Prints the related-story links of every weekly story, for reading through after a new
 * edition or a change to lib/ssk-ai/related.ts. Needs Node 22.15 or newer.
 *
 *   node scripts/list-related.mjs
 */
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

// The app imports its own files without an extension and as "@/…"; Node wants the real path.
registerHooks({
  resolve(specifier, context, next) {
    const own = specifier.startsWith("@/")
      ? path.join(root, specifier.slice(2))
      : specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !context.parentURL.includes("/node_modules/")
        ? fileURLToPath(new URL(specifier, context.parentURL))
        : null;
    const file = own && [".ts", ".tsx", "/index.ts"].map((end) => own + end).find((each) => existsSync(each));
    return file ? { url: pathToFileURL(file).href, format: "module-typescript", shortCircuit: true } : next(specifier, context);
  },
});

const load = (file) => import(pathToFileURL(path.join(root, file)).href);
const { getWeeklyIssues } = await load("lib/ssk-ai/index.ts");
const { getRelatedStories } = await load("lib/ssk-ai/related.ts");

let stories = 0;
let linked = 0;
for (const issue of getWeeklyIssues()) {
  console.log(`\nWeekly No. ${issue.edition.number}, ${issue.edition.periodLabel}`);
  for (const story of issue.stories) {
    const related = getRelatedStories(issue, story.id);
    stories += 1;
    linked += related.length > 0 ? 1 : 0;
    console.log(`  ${story.rank}. ${story.headline}  [${story.date}/${story.id}]`);
    for (const { when, dateLabel, title } of related) console.log(`       ${when === "earlier" ? "Earlier" : "Since then"}, ${dateLabel}: ${title}`);
  }
}
console.log(`\n${linked} of ${stories} stories have links.`);
