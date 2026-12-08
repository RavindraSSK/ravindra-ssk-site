import { NextResponse } from "next/server";

import {
  ANALYTICS_COOKIE,
  SESSION_COOKIE_OPTIONS,
  checkPassword,
  createSessionValue,
  isAuthConfigured,
} from "@/lib/analytics-auth";

export const runtime = "edge";
export const dynamic = "force-dynamic";

/**
 * A wrong password costs the caller this long before the next attempt is even
 * read. Five tries is plenty for a typo and useless for a dictionary.
 */
const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 900;

/** Salted hash of the caller's IP, used only as a rate-limit key. */
async function attemptKey(request: Request): Promise<string> {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";
  const salt = process.env.VISIT_HASH_SALT?.trim() || "ravindrassk-visit-salt";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`auth:${salt}:${ip}`));
  const hex = [...new Uint8Array(digest).slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `analytics:fail:${hex}`;
}

/**
 * Attempt counter in the same Redis store the visit counts use. If the store is
 * unreachable the gate still works — it simply cannot rate limit, so it refuses
 * rather than letting an unlimited number of guesses through.
 */
async function redis(commands: string[][]): Promise<unknown[] | null> {
  const url = process.env.KV_REST_API_URL?.trim();
  const token = process.env.KV_REST_API_TOKEN?.trim();
  if (!url || !token) return null;
  try {
    const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as Array<{ result?: unknown }>;
    return Array.isArray(payload) ? payload.map((e) => e?.result ?? null) : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: "The analytics password is not set up. Add ANALYTICS_PASSWORD and ANALYTICS_SESSION_SECRET." },
      { status: 503 },
    );
  }

  const key = await attemptKey(request);
  const counted = await redis([["GET", key]]);
  if (!counted) {
    return NextResponse.json({ error: "Sign-in is unavailable right now." }, { status: 503 });
  }
  if ((Number(counted[0] ?? 0) || 0) >= MAX_ATTEMPTS) {
    // Deliberately rejects the correct password too, or the lockout would be
    // no lockout at all. Said plainly, so it is not mistaken for a wrong one.
    return NextResponse.json(
      { error: "Locked for 15 minutes after 5 wrong tries. The right password will not work until it clears." },
      { status: 429 },
    );
  }

  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body.password === "string") password = body.password;
  } catch {
    // An unreadable body is simply a failed attempt.
  }

  if (!(await checkPassword(password))) {
    await redis([
      ["INCR", key],
      ["EXPIRE", key, String(LOCKOUT_SECONDS)],
    ]);
    return NextResponse.json({ error: "That password is not right." }, { status: 401 });
  }

  await redis([["DEL", key]]);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ANALYTICS_COOKIE, await createSessionValue(), SESSION_COOKIE_OPTIONS);
  return response;
}

/** Sign out. */
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ANALYTICS_COOKIE, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
  return response;
}
