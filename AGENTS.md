# AGENTS.md

## Cursor Cloud specific instructions

This repo is a single Next.js 16 (App Router) + React 19 personal portfolio site (`ravindra-ssk`). Package manager is **npm**. There is no backend, database, auth, or environment variables — the only service is the Next.js dev server.

- **Run (dev):** `npm run dev` starts the app on `http://localhost:3000` (Turbopack). This is the only service needed to exercise the whole product end-to-end.
- **Typecheck:** `npx tsc --noEmit` (passes).
- **Build:** `npm run build`.
- **Lint:** `npm run lint` passes.
- **Auto-generated files:** Running `next dev`/`next build` rewrites `tsconfig.json` (`jsx` → `react-jsx`, adds `.next/dev/types`) and `next-env.d.ts`. Do not commit these churn changes — revert with `git checkout -- tsconfig.json next-env.d.ts`.
- **Page content is read from disk at runtime:** `lib/site-content.ts` reads raw HTML files (`index.html`, `about.html`, `portfolio.html`, `contact.html`, `explore.html`, `explore/*.html`, `ssk-ai/tech-content/*.html`) relative to `process.cwd()`. Keep these files at the repo root / `explore/` / `ssk-ai/tech-content/` folders.
- **SSK AI Hub** (`/ssk-ai`) has these sections: **Tech Content** (`/ssk-ai/tech-content`, long-form, static HTML bodies + `lib/ssk-ai/tech-content.ts`), **Tech News** (`/ssk-ai/tech-news`, weekly editions authored as `SskAiIssue` objects) and **Monthly Reviews** (`/ssk-ai/monthly`, month-end recaps at `/ssk-ai/monthly/YYYY-MM`; the old monthly Tech News URLs 308-redirect). The publishing cadence and how to add an edition are documented in `lib/ssk-ai/EDITIONS.md`. URLs that moved out of `/explore` are 301-redirected in `next.config.js` — update both lists when a slug changes.
- **Hub search:** `lib/ssk-ai/hub-index.ts` builds one index from all edition data, served as static JSON at `/ssk-ai/search-index.json` and loaded only when someone searches. `lib/hub-search.ts` holds the matching, shared by the hub home and the ⌘K dialog. After a build, `node scripts/check-hub-index.mjs` checks that every link and anchor in it exists.
- **Hub theme:** every color and shape in the hub comes from the `--hub-*` tokens at the top of `ssk-hub.css` (light, dark, and `.hub-field` for anything on the solid field). Use the tokens, not raw values; another theme only sets them again.
- **AI Model Finder:** facts in `lib/ssk-ai/finder/data.ts` (models, prices, scores, shutdown dates, `CHECKED`), rules in `recommend.ts`, styles in `ssk-tools.css`. After any change run `node scripts/check-model-finder.mjs`, which tries every combination of answers. Check every price on the maker's own page before moving `CHECKED`.
- **Reading pages:** weekly editions, monthly reviews and Tech Content share `components/ssk-ai/reading-frame.tsx` and `ssk-read.css`; the diagrams and interactives inside editions are in `ssk-ai.css`. The contents list doubles as reading progress and works without JavaScript. `node scripts/list-related.mjs` prints the related-story links for reading through; after a build, `node scripts/check-reading-times.mjs` checks the stated reading times.
- **Contact page has no form:** `/contact` uses direct action links (email/social), not a submittable form.
