import type { HubSearchData } from "@/lib/hub-search";
import { getHubFacets, getHubIndex } from "@/lib/ssk-ai/hub-index";

/** The hub's search index, built once and fetched only when someone searches or filters. */
export const dynamic = "force-static";

export function GET() {
  const data: HubSearchData = { entries: [...getHubIndex()], facets: getHubFacets() };
  return Response.json(data, { headers: { "X-Robots-Tag": "noindex" } });
}
