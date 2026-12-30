/**
 * Tries every combination of answers in the AI Model Finder and checks that the rules on the
 * page hold. Run it after any change in lib/ssk-ai/finder. Needs Node 22.15 or newer.
 *
 *   node scripts/check-model-finder.mjs          pass or fail
 *   node scripts/check-model-finder.mjs --picks  also prints the pick for each job
 */
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
registerHooks({
  resolve(specifier, context, next) {
    const own =
      specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !context.parentURL.includes("/node_modules/")
        ? `${fileURLToPath(new URL(specifier, context.parentURL))}.ts`
        : null;
    return own && existsSync(own) ? { url: pathToFileURL(own).href, format: "module-typescript", shortCircuit: true } : next(specifier, context);
  },
});
const load = (file) => import(pathToFileURL(path.join(root, file)).href);
const data = await load("lib/ssk-ai/finder/data.ts");
const { AMOUNTS, BUDGETS, NEEDS, PRIORITIES, monthlyCost, readAnswers, recommend, writeAnswers, selfHostingCost, trialMetrics, compareTrials } = await load("lib/ssk-ai/finder/recommend.ts");
const { CHANGES, JOBS, MEDIA_MODELS, TEXT_MODELS } = data;

const problems = [];
const check = (ok, message) => ok || problems.push(message);

// The data itself.
const ids = [...TEXT_MODELS, ...MEDIA_MODELS].map(({ id }) => id);
check(new Set(ids).size === ids.length, "Two models share an id.");
for (const { id, input, output, long, score, taskCost } of TEXT_MODELS) {
  check(input > 0 && output > 0 && score.low <= score.high && taskCost.low <= taskCost.high, `${id}: a number is missing or the wrong way round.`);
  check(!long || (long.input >= input && long.output >= output), `${id}: its long-prompt price is lower than its normal one.`);
}
for (const job of JOBS.filter(({ kind }) => kind === "media")) {
  for (const order of Object.values(job.order)) for (const id of order) check(MEDIA_MODELS.some((model) => model.id === id), `${job.id}: no media model "${id}".`);
}
check(CHANGES.every(({ date }, i) => i === 0 || CHANGES[i - 1].date <= date), "The changes are not in date order.");

// Every combination of answers.
const needSets = Array.from({ length: 2 ** NEEDS.length }, (_, bits) => NEEDS.map(({ id }) => id).filter((_id, i) => bits & (1 << i)));
let tried = 0;
let empty = 0;
let selfHosted = 0;
for (const { id: job } of JOBS)
  for (const { id: priority } of PRIORITIES)
    for (const { id: amount } of AMOUNTS)
      for (const { id: budget, limit } of BUDGETS)
        for (const needs of needSets) {
          tried += 1;
          const answers = { job, priority, amount, budget, needs };
          const where = JSON.stringify(answers);
          check(JSON.stringify(readAnswers(writeAnswers(answers))) === where, `${where}: does not survive the address.`);
          const result = recommend(answers);
          if (result.kind === "none") {
            empty += 1;
            check(needs.length > 0, `${where}: nothing found without a must-have that explains it.`);
            if (JOBS.find((j) => j.id === job).kind === "media" && (needs.includes("open") || needs.includes("long"))) check(result.reason.includes("media"), `${where}: no incompatible requirement explanation.`);
            continue;
          }
          if (result.kind === "selfhost") {
            selfHosted++;
            check(needs.includes("open") && !needs.includes("free"), `${where}: incorrect self-hosted path.`);
            check(result.candidates.length > 0 && result.candidates.every((m) => m.open && m.score.high >= result.job.bar.min), `${where}: incompatible self-host shortlist.`);
            check(!("pick" in result) && !("overBudget" in result), `${where}: self-host shortlist presents an API price or budget judgement.`);
            check(result.budget === limit, `${where}: budget lost.`);
            continue;
          }
          check(!needs.includes("open"), `${where}: open requirement returned API priced pick.`);
          if (result.kind === "media") check(!needs.includes("long"), `${where}: media ignored long prompt requirement.`);
          const { model, cost } = result.pick;
          check(Number.isFinite(cost) && cost > 0, `${where}: the cost is ${cost}.`);
          check(result.overBudget === cost > limit, `${where}: the budget warning is wrong.`);
          check(!needs.includes("free") || model.free, `${where}: ${model.id} has no free tier.`);
          if (result.kind !== "text") continue;
          check(!needs.includes("open") || model.open, `${where}: ${model.id} has no open weights.`);
          const { bar } = result.job;
          const fits = TEXT_MODELS.filter(
            (each) =>
              each.score.high >= bar.min && (!needs.includes("free") || each.free) && (!needs.includes("open") || each.open) && monthlyCost(each, result.workload) <= limit,
          );
          if (fits.length > 0) {
            check(!result.overBudget, `${where}: something fits the budget, but the pick does not.`);
            if (priority === "quality") check(fits.every(({ score }) => score.high <= model.score.high), `${where}: a higher score fits.`);
            if (priority === "cost") check(fits.every((each) => monthlyCost(each, result.workload) >= cost), `${where}: something cheaper fits.`);
            if (priority === "balanced") {
              const strong = fits.filter(({ score }) => score.high >= bar.strong);
              check(result.belowBar === (strong.length === 0), `${where}: the "strong enough" note is wrong.`);
              check(strong.length > 0 || fits.every(({ score }) => score.high <= model.score.high), `${where}: a higher score fits.`);
              check(strong.length === 0 || strong.every((each) => monthlyCost(each, result.workload) >= cost), `${where}: something strong is cheaper.`);
            }
          }
          const shown = [model.id, ...result.suggestions.map((each) => each.model.id)];
          check(new Set(shown).size === shown.length, `${where}: a model is suggested twice.`);
          for (const { kind, model: other, cost: price } of result.suggestions) {
            check(kind !== "save" || price < cost, `${where}: "spend less" costs more.`);
            check(kind !== "up" || other.score.high >= model.score.high + 4, `${where}: "stronger" is not.`);
            check(kind !== "think" || other.taskCost.high < model.taskCost.high, `${where}: "heavy thinking" costs more.`);
            check(price > limit === result.suggestions.find((each) => each.kind === kind).overBudget, `${where}: a suggestion hides that it is over budget.`);
            check(kind !== "maker" || other.company !== model.company, `${where}: "another maker" is the same one.`);
          }
          check(!result.pair || result.pair.cost < cost, `${where}: two models cost more than one.`);
        }

// Independent arithmetic and observed-task edge cases.
check(selfHostingCost(2, 1.5, 100, 20) === 320, "Infrastructure formula is incorrect.");
check(selfHostingCost(1, 0, 0, 0) === 0, "Valid zero cost rejected.");
for (const input of [[0,1,100,0],[1.5,1,100,0],[1,-1,100,0],[1,1,745,0],[1,1,100,-1],[1,Infinity,100,0]]) check(selfHostingCost(...input) === null, "Invalid hosting input accepted.");
check(trialMetrics({attempts:10,successes:8,cost:4}).costPerSuccess === 0.5, "Cost per success incorrect.");
check(trialMetrics({attempts:10,successes:0,cost:4}).costPerSuccess === null, "Zero successes must not imply zero cost per success.");
check(trialMetrics({attempts:10,successes:11,cost:4}) === null, "Impossible successes accepted.");
const a={attempts:10,successes:9,cost:9}, b={attempts:10,successes:8,cost:4};
check(compareTrials(a,b,"quality",0.8).winner === "A", "Quality winner incorrect.");
check(compareTrials(a,b,"balanced",0.8).winner === "B", "Cost per success winner incorrect.");
check(compareTrials(a,b,"cost",0.9).winner === "A", "Minimum success threshold ignored.");
check(compareTrials(a,b,"cost",1).winner === "neither", "Unqualified result returned.");
check(compareTrials(a,a,"quality",0.8).winner === "tie", "Tie not detected.");
check(compareTrials(a,{...b,attempts:11},"cost",0.8) === null, "Different task counts compared.");
check(compareTrials(a,b,"cost",1.1) === null, "Invalid target accepted.");
check(compareTrials({attempts:10,successes:0,cost:0},{attempts:10,successes:0,cost:0},"quality",0).winner === "neither", "Zero-success trial presented as winner.");

if (process.argv.includes("--picks")) {
  for (const { id, label } of JOBS)
    for (const { id: priority, label: want } of PRIORITIES) {
      const { pick, suggestions = [] } = recommend({ job: id, priority, amount: "medium", budget: "any", needs: [] });
      console.log(`${label}, ${want.toLowerCase()}: ${pick.model.name} ($${pick.cost.toFixed(2)}) ${suggestions.map((each) => `${each.kind}=${each.model.name}`).join(", ")}`);
    }
}
console.log(`${TEXT_MODELS.length} text and ${MEDIA_MODELS.length} media models, ${CHANGES.length} dated changes, checked ${data.CHECKED}.`);
console.log(`${tried} combinations of answers, ${empty} with no match and ${selfHosted} self-hosted shortlists.`);
if (problems.length > 0) {
  console.error([...new Set(problems)].slice(0, 20).join("\n"));
  process.exit(1);
}
console.log("All good.");
