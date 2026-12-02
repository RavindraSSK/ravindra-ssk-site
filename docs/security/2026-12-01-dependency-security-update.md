# Dependency security update — December 1, 2026

Branch `fix/dependency-security-dec-2026`, cut from `master` at `09a638d`.

## What changed

`npm audit fix` without `--force`. Only `package-lock.json` changes; `package.json` ranges are
untouched, so every update stays inside the semver range already declared.

| Package | Before | After | Why |
| --- | --- | --- | --- |
| `next` (+ `@next/env`, `@next/swc-*`) | 16.2.9 | 16.4.6 | 25 advisories (5 critical, 6 high, 13 moderate, 1 low) |
| `sharp` (+ `@img/sharp-*`, libvips 1.2.4 → 1.3.5) | 0.34.5 | 0.35.6 | libvips / libheif / librsvg CVEs |
| `postcss` | 8.5.16 | 8.5.34 | source-map path traversal |
| `nanoid` | 3.3.15 | 3.3.20 | infinite loop on invalid size |
| `source-map-js` | 1.2.1 | 1.3.0 | event-loop DoS |
| `baseline-browser-mapping` | 2.10.19 | 2.11.41 | DoS on invalid input |
| `cross-spawn` | 7.0.6 | 7.1.2 | Windows command injection (dev) |
| `brace-expansion` | 1.1.14 / 5.0.6 | 1.1.22 / 5.1.2 | ReDoS/OOM (dev) |
| `browserslist` | 4.28.2 | 4.29.6 | unbounded memory (dev) |
| `js-yaml` | 4.3.0 | 4.3.2 | CPU exhaustion (dev) |
| `zod` | 4.4.3 | 4.6.7 | memory exhaustion (dev) |
| `postcss-selector-parser` | 6.1.2 | 6.1.6 | recursion DoS (dev) |
| `minimatch` (under `@typescript-eslint/typescript-estree`) | 10.2.5 | 11.0.10 | glob DoS (dev) |
| `typescript-eslint` family | 8.62.0 | 8.74.0 | carries the patched `minimatch` (dev) |

Supporting bumps pulled in by the above: `@swc/helpers`, `@emnapi/runtime`, `caniuse-lite`,
`electron-to-chromium`, `node-releases`, `semver`, `update-browserslist-db`; `cssesc` removed;
`@isaacs/nonrecursive-glob-match` added. 70 lockfile entries in total.

## Audit result

| | Critical | High | Moderate | Low | Total |
| --- | --- | --- | --- | --- | --- |
| Before (`npm-audit-2026-12-01-before.json`) | 2 | 8 | 9 | 0 | 19 |
| After (`npm-audit-2026-12-01-after.json`) | 0 | 0 | 0 | 0 | **0** |

## Next.js 16.4.6 against the official advisories

- The npm registry advisory endpoint (GitHub Advisory Database data) lists 25 advisories for
  `next@16.2.9` and **0 for `next@16.4.6`**. The highest patched floor among them is 16.4.5
  (GHSA-vc7v-qv4w-wrv8, GHSA-rhh4-g77r-r9qj, GHSA-f3mh-rxg3-f5g2, GHSA-pc58-hwjq-p385,
  GHSA-7qx7-33qx-rqx2, all “≤ 16.4.4 affected, patched 16.4.5”).
- The GitHub advisory pages for the critical RCEs confirm their patched versions:
  GHSA-2464-fhr4-w9xw and GHSA-673q-mjm6-r5xr → 16.4.1; GHSA-vcvr-r3jv-pc5j (`next/og`) → 16.3.6;
  GHSA-2xp9-vwfh-vxw4 (AVIF image optimisation) → 16.3.3.
- 16.4.6 is the current `latest` dist-tag. The Next.js blog's November 2026 security release
  post could not be loaded from the build sandbox.

## Verification

Run on the same machine against `next start`, first on unmodified `master`, then after the update:

- `npm ci`, `npm audit` (0), `npm run lint`, `npx tsc --noEmit`, `npm run build` — all pass.
- 160 smoke checks, **160/160 both before and after, with identical outcomes**:
  - all 43 sitemap pages at 1440px and 360px: HTTP 200, no JS errors, no failed same-origin
    requests, no horizontal overflow, valid JSON-LD;
  - rendered text, title, description, canonical and `og:image` of every page identical before
    and after; `sitemap.xml`, `robots.txt` and `manifest.webmanifest` byte-identical;
  - all 22 Open Graph / share images (3 generated routes + per-edition cards): same type,
    1200×630, and pixel-identical before and after;
  - `next/image` (now on sharp 0.35.6): PNG → WebP negotiation and resizing;
  - redirects in `next.config.js`, the `proxy.ts` legacy-host 308s and its matcher exclusions,
    and the 404 page;
  - `/api/visit` against an in-memory stand-in for the KV REST API: recording, aggregation,
    salted-IP uniques, 0.1° geo rounding, raw IPs never sent, 502 when the store fails and 503
    when it is not configured; the visit beacon, footer counter and `/analytics` map in the
    browser;
  - `/api/contact`: validation, honeypot, rate limit (429), 405 on GET and the 503 + `mailto`
    fallback when no email key is set (Resend itself was not called);
  - desktop and mobile navigation, Back, and theme persistence.
- `/_vercel/insights` and `/_vercel/speed-insights` are only served on Vercel, so locally the
  suite only checks that both scripts are injected.

## Follow-ups (not part of this change)

- Next.js 16.4 warns that the Edge Runtime is deprecated; `app/api/visit/route.ts` uses
  `runtime = "edge"`. It still builds and works; moving it to the Node.js runtime is a
  separate change.
- `eslint-config-next` stays at 16.2.9 (not vulnerable, still in range); align it with `next`
  in a routine update.
