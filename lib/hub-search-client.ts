import type { HubSearchData } from "@/lib/hub-search";

const INDEX_URL = "/ssk-ai/search-index.json";

let loaded: HubSearchData | null = null;
let pending: Promise<HubSearchData> | null = null;

/** The index if this visit already has it, so coming Back to the hub needs no second load. */
export const getLoadedHubSearch = () => loaded;

/** Loads the index once per visit. A failed load is forgotten, so calling again retries. */
export function loadHubSearch(): Promise<HubSearchData> {
  pending ??= fetch(INDEX_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`Search index: ${response.status}`);
      return response.json() as Promise<HubSearchData>;
    })
    .then((data) => {
      loaded = data;
      return data;
    })
    .catch((error: unknown) => {
      pending = null;
      throw error;
    });
  return pending;
}
