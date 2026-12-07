import { NextResponse } from "next/server";

import {
  FEEDBACK_STAGES,
  FEEDBACK_USES,
  isFeedbackRateLimited,
  readFeedback,
  recordNote,
  recordVote,
  type FeedbackStage,
  type FeedbackUse,
} from "@/lib/feedback";
import { isConfigured } from "@/lib/visits";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

function segment(value: string | null, max: number) {
  if (!value) return undefined;
  try {
    value = decodeURIComponent(value);
  } catch {
    // keep raw
  }
  return value.replaceAll("|", "/").trim().slice(0, max) || undefined;
}

/** Only article-like site paths: no query strings, nothing a visitor could inject. */
function resolvePath(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/")) return null;
  const path = raw.split(/[?#]/)[0].replace(/\/$/, "");
  return /^\/[a-z0-9/_-]{1,120}$/i.test(path) ? path : null;
}

function clean(raw: unknown, max: number) {
  if (typeof raw !== "string") return undefined;
  const value = raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return value ? value.slice(0, max) : undefined;
}

function resolveEmail(raw: unknown) {
  const value = clean(raw, 120);
  return value && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? value.toLowerCase() : undefined;
}

async function visitorKey(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || "unknown";
  const salt = process.env.VISIT_HASH_SALT?.trim() || "ravindrassk-visit-salt";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:fb:${ip}`));
  return [...new Uint8Array(digest).slice(0, 10)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Two kinds of post from the feedback box:
 *  - { kind: "vote", path, vote: "up" | "down" }
 *  - { kind: "note", path, vote?, use?, stage?, comment?, email? }
 * `website` is a honeypot field: real visitors never fill it.
 */
export async function POST(request: Request) {
  if (!isConfigured()) {
    return NextResponse.json({ error: "Feedback storage is not configured." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Pretend success for bots so they don't retry.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }

  const path = resolvePath(body.path);
  if (!path) return NextResponse.json({ error: "Invalid page." }, { status: 400 });

  if (await isFeedbackRateLimited(await visitorKey(request))) {
    return NextResponse.json({ error: "Too many submissions — please try again later." }, { status: 429 });
  }

  const where = {
    country: segment(request.headers.get("x-vercel-ip-country"), 2)?.toUpperCase(),
    city: segment(request.headers.get("x-vercel-ip-city"), 64),
  };
  const vote = body.vote === "up" || body.vote === "down" ? body.vote : undefined;

  if (body.kind === "vote") {
    if (!vote) return NextResponse.json({ error: "Invalid vote." }, { status: 400 });
    const saved = await recordVote(path, vote, where);
    return saved
      ? NextResponse.json({ ok: true }, { headers: NO_STORE })
      : NextResponse.json({ error: "Could not save." }, { status: 502 });
  }

  const use = FEEDBACK_USES.includes(body.use as FeedbackUse) ? (body.use as FeedbackUse) : undefined;
  const stage = FEEDBACK_STAGES.includes(body.stage as FeedbackStage) ? (body.stage as FeedbackStage) : undefined;
  const comment = clean(body.comment, 1000);
  const email = resolveEmail(body.email);
  if (!use && !stage && !comment && !email) {
    return NextResponse.json({ error: "Nothing to send." }, { status: 400 });
  }

  const saved = await recordNote({ ts: Date.now(), path, vote, use, stage, comment, email, ...where });
  return saved
    ? NextResponse.json({ ok: true }, { headers: NO_STORE })
    : NextResponse.json({ error: "Could not save." }, { status: 502 });
}

/** Private: the proxy requires the analytics cookie for GET /api/feedback. */
export async function GET() {
  if (!isConfigured()) {
    return NextResponse.json({ error: "Feedback storage is not configured." }, { status: 503 });
  }
  const stats = await readFeedback();
  if (!stats) return NextResponse.json({ error: "Unable to read feedback." }, { status: 502 });
  return NextResponse.json(stats, { headers: NO_STORE });
}
