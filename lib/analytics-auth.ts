/**
 * Password gate for the analytics console.
 *
 * The console shows per-city coordinates, referrers and a rolling event log, so
 * both the page and the detail endpoint sit behind this. The check is entirely
 * server-side: the browser only ever holds an opaque signed cookie, never the
 * password and never a value it could forge.
 *
 * Two environment variables, both set in Vercel and neither exposed to the
 * client (no NEXT_PUBLIC_ prefix):
 *   ANALYTICS_PASSWORD        the password typed into the login form
 *   ANALYTICS_SESSION_SECRET  random string used to sign the session cookie
 *
 * With either missing the gate reports "not configured" and the proxy refuses
 * access rather than falling open.
 */

export const ANALYTICS_COOKIE = "ssk_analytics";

/** How long a successful login lasts. */
const SESSION_SECONDS = 60 * 60 * 24 * 30;

export function isAuthConfigured(): boolean {
  return Boolean(process.env.ANALYTICS_PASSWORD?.trim() && process.env.ANALYTICS_SESSION_SECRET?.trim());
}

const encoder = new TextEncoder();

function toHex(bytes: ArrayBuffer): string {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Compares two strings in time that does not depend on where they first differ,
 * so a caller cannot learn the secret one character at a time by timing us.
 * Both sides are hashed first, which also makes the lengths equal.
 */
async function equals(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const va = new Uint8Array(ha);
  const vb = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < va.length; i += 1) diff |= va[i] ^ vb[i];
  return diff === 0;
}

async function sign(payload: string): Promise<string> {
  const secret = process.env.ANALYTICS_SESSION_SECRET?.trim() ?? "";
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(payload)));
}

export async function checkPassword(candidate: string): Promise<boolean> {
  const expected = process.env.ANALYTICS_PASSWORD?.trim();
  if (!expected) return false;
  // Both sides are trimmed. The stored value already was, so a password typed
  // on a phone — where the keyboard appends a space after autocomplete — failed
  // against a value that looked identical. Surrounding spaces in a password
  // carry no security worth that failure mode.
  return equals(candidate.trim(), expected);
}

/** Cookie value: "<expiry seconds>.<hmac of that expiry>". */
export async function createSessionValue(now = Date.now()): Promise<string> {
  const expires = Math.floor(now / 1000) + SESSION_SECONDS;
  return `${expires}.${await sign(String(expires))}`;
}

export async function verifySessionValue(value: string | undefined, now = Date.now()): Promise<boolean> {
  if (!value || !isAuthConfigured()) return false;
  const dot = value.lastIndexOf(".");
  if (dot <= 0) return false;
  const expires = Number(value.slice(0, dot));
  if (!Number.isFinite(expires) || expires * 1000 <= now) return false;
  return equals(value.slice(dot + 1), await sign(String(expires)));
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_SECONDS,
} as const;
