# Publishing a Tech News edition

Every edition of SSK AI Hub → Tech News is one TypeScript file exporting one
`SskAiIssue`. Nothing is generated, scraped, or auto-summarised: an edition exists
because it was written, and a calendar slot stays marked **Scheduled** on
`/ssk-ai/tech-news` until its file lands.

## The cadence

| Coverage window | Publishes | Edition kind |
| --- | --- | --- |
| Days 1–7 | 8th | `weekly` |
| Days 8–14 | 15th | `weekly` |
| Days 15–21 | 22nd | `weekly` |
| Days 22–end of month | 1st of the next month | `weekly` |
| Whole month, 1–end | Last day of the month | `monthly` |

A week's stories are gathered while the window runs and go out the morning after it
closes, the way a paper dates an edition rather than a feed timestamping a post. The
monthly edition is a recap that reads the month as one arc — it is not a concatenation
of the four weeklies.

**Where each kind lives (since December 2026).** Tech News (`/ssk-ai/tech-news`) lists
weekly editions only — desk, calendar, plan and JSON-LD all use `getWeeklyIssues()`.
Monthly recaps are published under Monthly Reviews at `/ssk-ai/monthly/YYYY-MM`
(`getIssuePath()` returns that for any `kind: "monthly"` edition, derived from
`edition.periodEnd`). A new monthly `SskAiIssue` is picked up by
`app/ssk-ai/monthly/[month]` and the archive in `lib/ssk-ai/monthly/archive.ts`
automatically. November 2026 is a hand-built page (`app/ssk-ai/monthly/2026-11`) with
the interactive replay. The August–October reviews used to live at
`/ssk-ai/tech-news/<slug>`; those URLs are 308-redirected in `next.config.js`
(`MIGRATED_MONTHLY_REVIEWS`), so keep that list in sync if a monthly slug changes.

The Monthly Reviews page leads with the newest entry of that archive and works out its
month range from it, so a new review needs no change there. An entry can name its
interactive `replay` (November has one): the link and the mention in the page description
show while it is the latest. A month without cover art
gets a drawn panel (`HubPanel`), and so does a weekly edition in the Tech News list.

The rules live in `lib/ssk-ai/schedule.ts` (`CADENCE_RULES`, `getMonthEditionWindows`).
They are pure date arithmetic in UTC with no reference to the current clock, so the
desk page renders identically on every build.

## Adding an edition

1. **Copy the template.** `lib/ssk-ai/issue-2026-08-12.ts` is the reference
   implementation; every field in `SskAiIssue` (`lib/ssk-ai/types.ts`) is exercised
   there. Name the new file `issue-YYYY-MM-DD.ts` after its publish date.
   `lib/ssk-ai/issue-2026-08-08.ts` additionally exercises the optional fields: an
   edition `hero` image, clickable `source.links`, and a per-edition
   `featuredProject.diagram`. Editorial images live in `public/ssk-ai/<publish-date>/`;
   an image declared before its file lands renders the designed
   "editorial image forthcoming" state rather than breaking.
   `lib/ssk-ai/issue-2026-09-08.ts` shows the options an edition supplied as a
   finished article uses: `readingList` (an index table, one block per row on a
   phone, each row linking to its story), `storyLabels` (relabelled story blocks,
   e.g. "Practical example — a proposed workflow"),
   `whatsActuallyNew` left out, multi-paragraph `whyItMatters` / `realWorldExample` /
   `developerTakeaway` arrays, inline `[label](https://…)` citations in copy, and
   `socialImage` — a 1200×630 share card made from the cover with
   `node scripts/make-social-card.mjs <cover.webp> <out.webp>` (the script picks its
   output encoder from `<out>`'s extension), which contains the whole cover on a
   padded background rather than cropping its headline or date. Editorial images are
   stored as WebP — `public/ssk-ai/<publish-date>/*.webp`, converted from source PNGs
   at `sharp` quality ~82 and kept at their native pixel dimensions — not PNG; once
   the WebP files exist, don't keep the PNG originals in the repo, since WebP alone
   runs roughly an order of magnitude smaller and that keeps deploy weight down.
   `next/image` and each edition's Open Graph route serve the WebP files directly
   with the correct MIME type. The same edition, after its same-day expansion, also
   uses `updates`
   (dated availability/policy follow-ups inside a story, rendered between "What
   happened?" and the analysis), `whatHappenedTable` (a small table after the "What
   happened?" paragraphs), `briefs` (focused briefs with their own anchors, rendered
   before the bigger picture and listed under Sources), a story without
   `buildability` (left out of its line of facts), and `dateModified` — the real ISO date-time of
   a revision to a published edition, carried into `article:modified_time`, JSON-LD
   and the sitemap while `datePublished` stays as it was.
   `lib/ssk-ai/issue-2026-09-15.ts` has no `featuredProject` — leave `projects`,
   `projectsIntro`, and `featuredProject` out entirely rather than supplying an empty
   array; `SskAiIssuePage` only renders “What Can We Build?” when `projects` is
   non-empty. It also builds `readingList` from a source package whose “week at a
   glance” summary was five themes rather than one row per story: each story and
   brief took the question text from the theme it belonged under, so every row still
   resolves to exactly one `storyId` anchor. Its safety story uses `updates` to keep a
   same-week follow-up (a pacing proposal, then a draft code of conduct) as dated
   entries under the main event rather than rewriting the story around the latest one.
   `lib/ssk-ai/issue-2026-09-22.ts` only illustrates three of its seven stories —
   `story.visual` is optional, and a story with nothing worth illustrating (no
   `AmieVisual` placeholder, no borrowed diagram) simply carries no `visual` field;
   `StorySection` renders no picture when it's absent.
   Its three illustrated stories, plus its featured project, use `CodedDiagram` ids
   (`governed-access`, `incident-loop`, `migration-factory`, `governed-research-agent`)
   built on a shared `SequenceDiagram` helper in `components/ssk-ai/diagrams.tsx`: a
   vertical, arbitrary-length step flow with an optional single branch point, for
   source material that is already written as “A ↓ B ↓ C” rather than shaped for the
   five-stage `ssk-pipeline` grid or the hub-and-two-tiers `ssk-flow`. Prefer it over
   inventing a new bespoke diagram whenever a manifest's diagram is a plain sequence.

   `lib/ssk-ai/issue-2026-10-01.ts` is the second monthly edition (September 2026).
   `MonthlyCapsulePage` derives the month names in its headings from the edition, so a
   monthly needs no layout changes. Its file is named for its real publish date
   (October 1), not backdated to the month's last day. Most of its developments link
   into the weeklies; the ones no weekly carried — mostly announced September 25–30 —
   were checked against primary sources and their `read` link goes to that source.
   A monthly can also carry `projects` and `featuredProject`, rendered as a "What Can
   We Build?" section above the week-by-week list.

   `lib/ssk-ai/issue-2026-10-08.ts` (October 1–7, 2026) shows the optional fields for an
   article supplied with section groupings and multi-day stories:
   - `sectionHeading` on a story renders an article section heading above it.
   - `additionalDates` lists a story on further calendar days.
   - `isoDate` on a brief lists the brief on the newsroom calendar.
   - `visual` on a brief (an editorial image) renders between its title and body.
   - `readingListLabels` relabels the reading-list title and third column.
   - `firstDeliverable` adds a line to a project card.

   `lib/ssk-ai/issue-2026-10-15.ts` (October 8–14, 2026) is a short-format edition. Each
   story carries only the update, a proposed example and a short take:
   - It leaves out `whyItMatters`, `applications` and `beforeChangeResult`, which are
     optional.
   - `closingSections` adds short closing sections after the stories (a weekend
     exercise, a reader prompt with lettered `options`). The prompt invites comments;
     it is not a voting form.
   - The edition hero now loads eagerly; later images stay lazy.

   `lib/ssk-ai/issue-2026-12-15.ts` (December 8–14, 2026) is the first interactive
   edition. `components/ssk-ai/interactives.tsx` renders data-driven blocks, each with
   its own visual treatment:
   - `openingInteractive` (after the at-a-glance table) and `story.interactive` (after a story)
     take an `EditionInteractive`: `discovery-map`, `layer-editor`,
     `router-simulator` or `decision-check` (with an optional fictional `evidence` card).
   - `story.lab` takes one too, shown with the diagram before the analysis. Two kinds were
     added for it in `issue-2026-12-28.ts`: `comparison-bars` (figures a source reports, on
     one scale; `note` must name the source) and `shared-memory` (one representation, several tasks).
   - `experiment` (reader-run Build-or-Skip notebook, or `kind: "cost-per-result"` for two
     workflows on the same tasks; fields start empty),
     `checklist` and `quiz` (answer reveal, per-question dots, restart) render after
     the stories and before `closingSections`.
   - Everything is client-only: no network calls, no storage, and synthetic numbers
     only, except the sourced figures in `comparison-bars`.

2. **Fill in the `edition` block.** This is what places the edition on the calendar:

   ```ts
   edition: {
     kind: "weekly",          // or "monthly"
     number: 2,               // sequential within its kind
     volume: 1,               // bumped once a year
     periodStart: "2026-08-15",
     periodEnd: "2026-08-21",
     periodLabel: "August 15–21, 2026",
   },
   ```

   `periodEnd` is what `buildMonthPlan` matches against, so it decides which window on
   the desk the edition fills. State the window you actually covered — the matcher
   accepts any period ending inside a window rather than forcing the canonical
   boundaries.

3. **Register it.** Import the export in `lib/ssk-ai/index.ts` and add it to `ISSUES`.
   Sorting, the archive, the calendar, `generateStaticParams`, the sitemap, and the
   Open Graph image all read from that one array.

4. **Check its tags.** Every story, brief and monthly development joins the hub's search
   and filters by itself. Topics and companies come from keyword rules in
   `lib/ssk-ai/topics.ts`; run `npm run build && node scripts/check-hub-index.mjs --tags`
   to list the newest edition's tags and to prove every search link opens a real page and
   anchor. Correct a wrong tag in `TOPIC_OVERRIDES` or `COMPANY_OVERRIDES`, not by bending
   a rule.

5. **Read its related links.** After a story the page links up to two stories of other
   editions on the same subject. `node scripts/list-related.mjs` prints them for every
   story; the rules, and how to correct them, are in `lib/ssk-ai/related.ts`.

6. **Check its reading time.** After a build, `node scripts/check-reading-times.mjs` compares
   every stated time with the words on the page.

7. **Check it renders.** `npm run dev`, then `/ssk-ai/tech-news` — the new edition
   should be the current one, and its calendar slot should flip from Scheduled to
   Published.

## How the page is put together

Weekly editions, monthly reviews and Tech Content share one frame, `ReadingFrame`: the
opening, the text beside its contents, the end of the page. What an edition's data does there:

- `posterHeadline` is the story's line on the cover. It becomes the second line of the
  contents entry, or the entry itself when it is a shorter version of the headline.
- Reading times count what the page shows on arrival, labs included, sources folded
  (`lib/ssk-ai/reading.ts`). The "Short version" switch shows by itself when it saves four
  minutes or more; it keeps a story's headline, picture, first block and main block.
- A story's main block is set larger than the others: "Why it matters", or the block an
  edition gives that name with `storyLabels`, or the takeaway.
- With more than seven stories, phones list the first five and fold the rest.
- `relatedReading` closes the text, after the sources.
- A picture taller than it is wide stands beside the first block; any other fills the column.
- Everything a reader can jump to is listed in `contentsOf()` in `issue-page.tsx`. A new kind
  of block belongs there too.

## Editorial rules

- **Every story carries its source.** `story.source` is not optional and is rendered
  under "Sources & Verification" on the edition page. If a claim cannot be attributed,
  it does not go in.
- **Separate demonstrated from potential.** `StoryApplication.kind` is
  `"demonstrated"` or `"potential"`; a capability someone has shown and a capability
  someone might build are not the same claim, and the page marks them differently.
- **`buildability` is a judgement, so say whose.** Use `buildabilityNote` when the
  rating needs a caveat (gated access, unreleased weights, licence limits).
- **Don't retro-fit old editions to the grid.** The August 12, 2026 edition predates
  the calendar and covers August 6–12; its `edition` block says so rather than being
  rounded to 8–14.

## Tech Content, for contrast

The other desk, `/ssk-ai/tech-content`, is long-form and has no schedule. Its index is
driven by `lib/ssk-ai/tech-content.ts` and each article body is static HTML in
`ssk-ai/tech-content/<slug>.html`. To add one: write the HTML (copy the structure of an
existing file — the app only reads what is inside `<main>`), add the entry to
`techContentArticles`, and the index row, route, metadata, JSON-LD, and sitemap entry
follow from it. The file holds only the article: its title, facts, text and notes. The contents
list, its anchors, the copy buttons and the table labels are made from it at build time
(`lib/ssk-ai/article.ts`), so a changed `<h2>` also changes its anchor. The entry marked `featured` leads the page; without one the newest does.

## Which hub address to use

In anything people share or read off the site (LinkedIn posts, newsletters, downloads,
citations in edition copy) use the short address: `https://sskaihub.ravindrassk.com/tech-news/<slug>`,
`/monthly/YYYY-MM`, `/tech-content/<slug>` or `/tools/<tool>`. It redirects to the matching
`/ssk-ai/...` page. Share buttons already do this through `getShareUrl()` in `lib/site-url.ts`.

Keep `/ssk-ai/...` for menus, in-site links, canonical URLs, the sitemap, the feed and
JSON-LD, so readers skip the redirect and search engines see one address per page.
