import type { HubSectionId } from "@/lib/hub-search";

export const HUB_PATH = "/ssk-ai";
/** The search field on the hub home; links to it focus the field. */
export const HUB_SEARCH_ID = "hub-search";

/** The hub's sections, in reading order. Small enough for client components to import. */
export const HUB_SECTIONS: readonly {
  id: HubSectionId;
  name: string;
  /** For the section bar on a phone, where all of them have to fit. */
  short: string;
  path: string;
  about: string;
  unit: readonly [string, string];
  /** What to call the one item the hub home links to. */
  pick: string;
}[] = [
  {
    id: "tech-news",
    name: "Tech News",
    short: "News",
    path: "/ssk-ai/tech-news",
    about: "What changed in AI each week, and what you can do with it.",
    unit: ["edition", "editions"],
    pick: "Newest",
  },
  {
    id: "tech-content",
    name: "Tech Content",
    short: "Content",
    path: "/ssk-ai/tech-content",
    about: "Career guides, tutorials and research notes that stay useful.",
    unit: ["article", "articles"],
    pick: "Newest",
  },
  {
    id: "monthly",
    name: "Monthly Reviews",
    short: "Monthly",
    path: "/ssk-ai/monthly",
    about: "The developments that mattered each month, in plain language.",
    unit: ["review", "reviews"],
    pick: "Newest",
  },
  {
    id: "broadcast",
    name: "Broadcast",
    short: "Broadcast",
    path: "/ssk-ai/broadcast",
    about: "Original AI news bulletins, with narration, video and verified sources.",
    unit: ["episode", "episodes"],
    pick: "Newest",
  },
  {
    id: "tools",
    name: "Tools",
    short: "Tools",
    path: "/ssk-ai/tools",
    about: "Pick a model, estimate API costs and check retirement dates.",
    unit: ["tool", "tools"],
    pick: "Free tool",
  },
];
