"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

/** Only same-origin paths are accepted, so ?from= cannot bounce you off-site. */
function safeReturnTo(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/analytics";
  return raw;
}

export function AnalyticsLogin() {
  const params = useSearchParams();
  const notConfigured = params.get("setup") === "1";

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/analytics-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        // A full page load, not router.replace. Two reasons, and both of them
        // made a correct password fail intermittently:
        //   1. A client-side navigation can fire its request before the browser
        //      has committed the Set-Cookie from this response, so the proxy
        //      sees no session cookie and bounces straight back here.
        //   2. Next's client router caches the proxy's earlier redirect to this
        //      page and can replay it without consulting the server at all.
        // assign() leaves the login page in history, which is harmless: it
        // redirects to the console once the cookie is set.
        window.location.assign(safeReturnTo(params.get("from")));
        return;
      }

      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "Could not sign in.");
      setPassword("");
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  if (notConfigured) {
    return (
      <div className="vc-gate">
        <p className="vmap-console__eyebrow" aria-hidden="true">{"/// SSK · ACCESS CONTROL"}</p>
        <h1 className="vmap-console__title">Not Configured</h1>
        <p className="vmap-console__sub">
          This console is locked but no password has been set, so there is no way in. Add{" "}
          <code>ANALYTICS_PASSWORD</code> and <code>ANALYTICS_SESSION_SECRET</code> to the
          project&rsquo;s environment variables in Vercel and redeploy.
        </p>
      </div>
    );
  }

  return (
    <div className="vc-gate">
      <p className="vmap-console__eyebrow" aria-hidden="true">{"/// SSK · ACCESS CONTROL"}</p>
      <h1 className="vmap-console__title">Restricted Uplink</h1>
      <p className="vmap-console__sub">
        Visitor analytics for ravindrassk.com. Enter the access key to continue.
      </p>

      <form className="vc-gate__form" onSubmit={submit}>
        <label className="vc-gate__label" htmlFor="analytics-password">
          Access key
        </label>
        <input
          id="analytics-password"
          className="vc-gate__input"
          type="password"
          name="password"
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-describedby={error ? "analytics-password-error" : undefined}
          aria-invalid={error ? true : undefined}
        />
        <button className="vc-gate__button" type="submit" disabled={busy || !password}>
          {busy ? "Verifying…" : "Unlock"}
        </button>
      </form>

      <p
        className="vc-gate__error"
        id="analytics-password-error"
        role="status"
        aria-live="polite"
        hidden={!error}
      >
        {error ? `▲ ${error}` : null}
      </p>
    </div>
  );
}
