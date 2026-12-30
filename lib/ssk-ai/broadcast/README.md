# Independent SSK AI Broadcast

The broadcast section is separate from Tech News and its article narration feature. Its episode registry contains only approved publication records. The initial archive is intentionally empty, noindex, and excluded from the sitemap until an independently researched and produced episode is ready.

## Editorial and media contract

1. Research primary sources; retain factual evidence and draft scripts privately.
2. Verify claims and approve script, media rights and synthetic presenter disclosure.
3. Render MP3 and optional 1080p video; create a separate 9:16 Reel from the same script; export captions and source-indexed transcript. Keep masters out of the repository.
4. Measure duration, file bytes and SHA-256. Prefer a small self-hosted MP3 for the first pilot; use object storage only after budget/rights approval for expanding media. Keep public URLs immutable by revision.
5. Put small files in `public/ssk-ai/broadcast/<slug>/`. Add an episode to episodes.ts only after approval, between the registry markers. Chapter IDs are unique and safe URL anchors, timestamps increasing within the audio duration, every factual chapter cites verified sources, topic IDs match hub topics. Captions required for video. Test actual audio/video on mobile and desktop, then open a PR for final publishing approval.

## Approval record

```ts
approval: {
  editorial: { by: "Name", at: "2027-01-15T18:00:00Z" },
  media: { by: "Name", at: "2027-01-15T18:20:00Z", sha256: ["<audio hash>", "<video hash>"] },
}
```

Media approval lists the hash of every file that was watched or heard. Re-rendering a file changes its hash, so it needs a new sign-off. A revision (`modifiedAt`) needs a new editorial sign-off. The names are a record only: the real approval is merging the pull request.

## Checks

- Every build validates the registry and stops on an incomplete or mismatched approval.
- `node scripts/check-broadcast.mjs` also opens each audio, video, caption and poster file and compares its size and SHA-256. It downloads files hosted elsewhere.
- `node scripts/check-broadcast-routes.mjs` checks a running build. It expects noindex and no sitemap entry while the registry is empty, and the opposite once an episode is published.
- CI runs both, then repeats them with a temporary test episode, so the first release does not meet an untested path.

These do not judge sound, pictures, captions or the stated duration. Play the real files on a phone and a computer before approving.

Only News Flash shows at launch. Another programme appears once it has a published episode.

No scheduled release, paid service, real journalist impersonation, autoplay or fake live status. A correction updates media and transcript and adds a dated notice. This foundation does not generate content or publish an episode.
