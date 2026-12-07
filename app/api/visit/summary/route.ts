import { NextResponse } from "next/server";

import { isConfigured, readSummary } from "@/lib/visits";

export const runtime = "edge";

/**
 * The only public read: the running visit total and how many countries it has
 * seen. The footer chip renders on every page, so this is cached at the edge —
 * pointing the footer at the detailed GET cost one uncached store round trip
 * per page view, and that endpoint is now behind the analytics password anyway.
 */
export async function GET() {
  if (!isConfigured()) {
    return NextResponse.json({ error: "not configured" }, { status: 503 });
  }

  const summary = await readSummary();
  if (!summary) {
    return NextResponse.json({ error: "unavailable" }, { status: 502 });
  }

  return NextResponse.json(summary, {
    headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
