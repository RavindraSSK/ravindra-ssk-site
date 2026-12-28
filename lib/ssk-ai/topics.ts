/**
 * Topics and companies for the hub's search and filters.
 *
 * Both are worked out from an entry's own words (headline, type, summary), so a new
 * edition is tagged the moment it is registered. When the rules get one wrong, correct
 * it in TOPIC_OVERRIDES or COMPANY_OVERRIDES below; never bend a rule to fix one story.
 */

export type TopicId =
  | "models"
  | "agents"
  | "coding"
  | "open-models"
  | "voice-audio"
  | "images-video"
  | "science-research"
  | "safety-security"
  | "hardware-robotics"
  | "business-careers";

type Rule = { id: string; label: string; match: RegExp };

/** Display order is the order readers see. */
export const TOPICS: readonly (Rule & { id: TopicId })[] = [
  {
    id: "models",
    label: "Models",
    match:
      /\b(frontier models?|reasoning models?|model family|small-model|multimodal (models?|reasoning|ai)|efficient models?|specialized models?|gpt-\d(\.\d)? (astra|sol|luna|terra)|claude (opus|sonnet|haiku|fable|mythos)|gemini \d(\.\d)? (flash|argon|carbon|hydrogen|neon)|gemini helium|muse (ember|wonder|spark)|^models?\b)/gi,
  },
  {
    id: "agents",
    label: "Agents",
    match: /\b(agents?|agentic|subagents?|computer use|autopilot|copilot evals|personal assistants?)\b/gi,
  },
  {
    id: "coding",
    label: "Coding",
    match:
      /\b(coding|codex|copilot|cursor|developer (tools?|tooling|workflow|platform|infrastructure|apis?)|software[- ]engineering|sdk|code review|pull requests?|terminal|rust|python|cuda)\b/gi,
  },
  {
    id: "open-models",
    label: "Open Models",
    match: /\b(open[- ]weights?|open[- ]models?|open[- ]source[sd]?|apache 2\.0|hugging face|local ai)\b/gi,
  },
  {
    id: "voice-audio",
    label: "Voice & Audio",
    match: /\b(voice|speech|audio|transcri(be|ption|pts?)|tts|music|duplex|translate|gpt-live|gemini live)\b/gi,
  },
  {
    id: "images-video",
    label: "Images & Video",
    match: /\b(images?|video|visual (ai|creation)|generative media|creative (ai|tools)|world models?|nano banana|design workspace)\b/gi,
  },
  {
    id: "science-research",
    label: "Science & Research",
    match:
      /\b(science|scientific|biology|biological|biomolecular|biomarkers?|genom\w+|health\w*|medical|chemistry|cheminformatics|physics|mathematic\w*|quantum|weather|forecasting|earth|lunar|proteins?|kinase|benchmark|arxiv|life[- ]sciences?|^research)\b/gi,
  },
  {
    id: "safety-security",
    label: "Safety & Security",
    match:
      /\b(safety|safeguards?|security|cyber\w*|cybersecurity|governance|oversight|misalignment|alignment|provenance|watermarking|privacy|backdoors?|moderation|authoriz\w+|consent|defenders|stop condition)\b/gi,
  },
  {
    id: "hardware-robotics",
    label: "Hardware & Robotics",
    match:
      /\b(hardware|robot\w*|prosthetics?|embodied|physical (ai|world|devices)|chips?|eda|cad|gpus?|h100|tpus?|data[- ]cent(er|re)s?|campus|inference (infrastructure|service|serving|& deployment)|serving infrastructure|local pcs?|orbit|vera rubin)\b/gi,
  },
  {
    id: "business-careers",
    label: "Business & Careers",
    match:
      /\b(enterprise|business|finance|financial|invest(ment|ing)|acqui(re|res|sition)|ipo|licensing|careers?|hiring|job market|salar(y|ies)|presentations?|economy|payments?|ads?|customer experience|partnership|public services)\b/gi,
  },
];

/** Products count as their maker, so "Claude" finds Anthropic. */
export const COMPANIES: readonly Rule[] = [
  { id: "openai", label: "OpenAI", match: /\b(openai|gpt|chatgpt|codex|textgrain)\b/gi },
  { id: "anthropic", label: "Anthropic", match: /\b(anthropic|claude)\b/gi },
  {
    id: "google",
    label: "Google",
    match:
      /\b(google|deepmind|gemini|genie|lyria|nano banana|alphafold|alphagenome|weathernext|embeddinggemma|cellgemma|medgemma|antigravity|project suncatcher)\b/gi,
  },
  { id: "microsoft", label: "Microsoft", match: /\b(microsoft|mai|windows|azure)\b/gi },
  { id: "meta", label: "Meta", match: /\b(Meta|Muse (Ember|Wonder|Spark|Code))\b/g },
  { id: "nvidia", label: "NVIDIA", match: /\b(nvidia|nemotron|cuda|tensorrt|vera rubin)\b/gi },
  { id: "github", label: "GitHub", match: /\b(github|copilot (fusion|evals|code review|agent workflows))\b/gi },
  { id: "mistral", label: "Mistral", match: /\b(mistral|voxtral|shieldstral|crashtral|clipstral)\b/gi },
  { id: "alibaba", label: "Alibaba (Qwen)", match: /\b(alibaba|qwen)/gi },
  { id: "deepseek", label: "DeepSeek", match: /\bdeepseek\b/gi },
  { id: "aws", label: "AWS", match: /\b(aws|amazon|sagemaker|agentcore|strands)\b/gi },
  { id: "hugging-face", label: "Hugging Face", match: /\bhugging face\b/gi },
  { id: "ai2", label: "Ai2", match: /\b(ai2|molmo|specter3)\b/gi },
  { id: "ibm", label: "IBM", match: /\bibm\b/gi },
  { id: "cloudflare", label: "Cloudflare", match: /\bcloudflare\b/gi },
  { id: "decagon", label: "Decagon", match: /\bdecagon\b/gi },
];

const MAX_TOPICS = 3;
const MAX_COMPANIES = 4;

/** Hand corrections, keyed "<story date>/<anchor>", or "<YYYY-MM>/<anchor>" for a monthly development. */
export const TOPIC_OVERRIDES: Readonly<Record<string, readonly TopicId[]>> = {
  // December 2026
  "2026-12-25/brief-2026-12-25-kling-4-5-preview": ["images-video"],
  "2026-12-24/tencent-hy-4-1-flash": ["agents", "open-models"],
  "2026-12-24/ling-3-3-flash": ["open-models", "models"],
  "2026-12-23/memor-spatial-memory": ["science-research", "images-video"],
  "2026-12-23/brief-2026-12-23-glm-5-4-weights": ["open-models", "coding"],
  "2026-12-22/nvidia-dory-2": ["models", "open-models"],
  "2026-12-21/openai-voyager": ["models", "business-careers"],
  "2026-12-04/qwen4-minimax-m4": ["open-models", "models"],
  "2026-12-02/brief-2026-12-02-mistral-content-authenticity": ["safety-security", "images-video"],
  // November 2026
  "2026-11-24/openai-healthcare-configurations": ["science-research", "models"],
  "2026-11-11/gemini-decisions-api": ["models", "coding"],
  "2026-11-04/linux-patch-pipeline": ["safety-security", "coding"],
  "2026-11/dev-genie-4": ["images-video"],
  "2026-11/dev-antigravity-scientific-workflows": ["science-research", "agents"],
  "2026-11/dev-copilot-evals-and-uk-aisi-research": ["agents", "coding", "safety-security"],
  "2026-11/dev-microsoft-agent-365": ["agents", "safety-security"],
  "2026-11/dev-mistral-clipstral": ["open-models", "images-video"],
  "2026-11/dev-nvidia": ["business-careers"],
  // October 2026
  "2026-10-21/nvidia-openshell": ["agents", "safety-security", "hardware-robotics"],
  "2026-10-20/mistral-voxtral-3": ["voice-audio", "agents"],
  "2026-10-13/google-play-personal-apps": ["coding"],
  "2026-10-02/chatgpt-finances-access": ["business-careers"],
  "2026-10-02/cloudflare-web-search": ["coding", "agents"],
  "2026-10-01/cloudflare-ai-search": ["coding"],
  "2026-10-01/clef-strands-decider": ["open-models", "models"],
  "2026-10-01/chatgpt-shopping-scan": ["images-video"],
  // September 2026
  "2026-09/dev-openai-dots": ["agents"],
  "2026-09/dev-microsoft-copilot-autopilot": ["agents", "business-careers"],
  "2026-09-17/anthropic-life-sciences-verification": ["science-research", "safety-security"],
  "2026-09-17/chatgpt-for-word": ["business-careers"],
  "2026-09-16/smartarm-vision-prosthetics": ["hardware-robotics", "science-research"],
  "2026-09-15/sagemaker-instance-preference": ["hardware-robotics", "coding"],
  "2026-09-15/google-ai-economy-atlas": ["business-careers", "science-research"],
  "2026-09-11/runway-model-licensing": ["business-careers", "images-video"],
  "2026-09-10/toolgrad-explainer": ["agents", "science-research"],
  "2026-09-09/google-finland-investment": ["business-careers", "hardware-robotics"],
  "2026-09-05/tcs-hypervault-campus": ["hardware-robotics", "business-careers"],
  "2026-09-03/nvidia-hugging-face": ["open-models", "business-careers"],
  "2026-09-03/neomme": ["models", "images-video"],
  // August 2026
  "2026-08-28/tensorrt-model-connect": ["hardware-robotics", "open-models"],
  "2026-08-27/anthropic-mhs": ["hardware-robotics", "agents"],
  "2026-08-27/deepmind-double-blind-eval": ["safety-security", "science-research"],
  "2026-08-19/spade-adaptive-environments": ["agents", "science-research"],
  "2026-08-11/nvidia-lightning-switchyard": ["agents", "open-models", "models"],
  "2026-08-06/agent-plugins-1-0": ["agents", "coding"],
  "2026-08-04/mistral-shieldstral": ["safety-security", "open-models"],
  // Tech Content
  "2025-11-15/grad-cam-flood-detection": ["science-research", "images-video"],
  "2025-10-01/civil-engineering-to-geoai": ["business-careers", "science-research"],
};

/** Mostly companies a story mentions only in passing, taken back out. */
export const COMPANY_OVERRIDES: Readonly<Record<string, readonly string[]>> = {
  "2026-12-22/agent-safety-publications": ["openai", "anthropic"],
  "2026-12-17/open-weights": ["mistral", "meta"],
  "2026-10-20/deepseek-deepinfer": ["deepseek"],
  "2026-10-16/chatgpt-slides": ["openai"],
  "2026-10-13/nvidia-pair": ["nvidia"],
  "2026-10-07/biohub-virtual-biology": [],
  "2026-10-06/openai-math-release": ["openai"],
  "2026-09-03/hugging-face-funes": ["hugging-face"],
  "2026-08-04/mistral-shieldstral": ["mistral"],
};

export type TagInput = { headline: string; type: string; summary: string };

const hits = (text: string, rule: Rule) => text.match(rule.match)?.length ?? 0;

/** Headline and type decide; the summary only settles ties or adds a topic it clearly repeats. */
function rank(rules: readonly Rule[], input: TagInput, threshold: number, max: number) {
  return rules
    .map((rule, order) => ({
      id: rule.id,
      order,
      score:
        Math.min(hits(input.headline, rule), 2) * 3 +
        Math.min(hits(input.type, rule), 2) * 3 +
        Math.min(hits(input.summary, rule), 3),
    }))
    .filter(({ score }) => score >= threshold)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, max)
    .map(({ id }) => id);
}

export function tagTopics(key: string, input: TagInput): TopicId[] {
  const fixed = TOPIC_OVERRIDES[key];
  if (fixed) return [...fixed];
  const found = rank(TOPICS, input, 3, MAX_TOPICS) as TopicId[];
  return found.length > 0 ? found : ["models"];
}

export function tagCompanies(key: string, input: TagInput): string[] {
  const fixed = COMPANY_OVERRIDES[key];
  if (fixed) return [...fixed];
  return rank(COMPANIES, input, 1, MAX_COMPANIES);
}
