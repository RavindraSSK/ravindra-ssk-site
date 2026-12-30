/**
 * Checks the broadcast registry, its approvals and its media files:
 *
 *   node scripts/check-broadcast.mjs             the real registry
 *   node scripts/check-broadcast.mjs --fixture   also allows the temporary CI episode
 *
 * Needs Node 22.18 or newer, which runs the imported TypeScript as is.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getBroadcastEpisodes, validateEpisodes } from "../lib/ssk-ai/broadcast/episodes.ts";
import { FIXTURE_SLUG } from "./broadcast-fixture.mjs";

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function load(url) {
  if (url.startsWith("https://")) {
    const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }
  const file = path.resolve(publicDir, `.${decodeURIComponent(url.split(/[?#]/)[0])}`);
  if (!file.startsWith(publicDir + path.sep)) throw new Error("outside public/");
  return readFile(file);
}

const looksLike = {
  "audio/mpeg": (b) => b.subarray(0, 3).toString("latin1") === "ID3" || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0),
  "video/mp4": (b) => b.subarray(4, 8).toString("latin1") === "ftyp",
};

async function checkFiles(episodes) {
  const errors = [];
  for (const e of episodes) {
    const open = async (url, kind) => {
      try { return await load(url); }
      catch (error) { errors.push(`${e.slug}: cannot open ${kind} ${url} (${error.code ?? error.message})`); }
    };
    for (const [kind, media] of [["audio", e.audio], ["video", e.video]]) {
      if (!media) continue;
      const bytes = await open(media.url, kind);
      if (!bytes) continue;
      if (bytes.length !== media.bytes) errors.push(`${e.slug}: ${kind} is ${bytes.length} bytes, the record says ${media.bytes}`);
      if (sha256(bytes) !== media.sha256) errors.push(`${e.slug}: ${kind} does not match its SHA-256`);
      if (!looksLike[media.mime]?.(bytes)) errors.push(`${e.slug}: ${kind} is not a ${media.mime} file`);
    }
    if (e.captions) {
      const captions = await open(e.captions.url, "captions");
      if (captions && !/^\uFEFF?WEBVTT/.test(captions.toString("utf8"))) errors.push(`${e.slug}: captions are not WebVTT`);
    }
    if (e.poster) await open(e.poster.url, "poster");
  }
  return errors;
}

// 1. The registry as it is.
const episodes = getBroadcastEpisodes();
if (!process.argv.includes("--fixture")) {
  assert.ok(!episodes.some((e) => e.slug === FIXTURE_SLUG), "The CI test episode is in the registry. Remove it.");
}
assert.deepEqual(validateEpisodes(episodes), []);
assert.deepEqual(await checkFiles(episodes), []);

// 2. The rules themselves, on in-memory records that never reach the public registry.
const hash = "a".repeat(64);
const other = "b".repeat(64);
const at = "2026-12-30T00:00:00Z";
const later = "2026-12-31T00:00:00Z";
const good = {
  slug: "test", title: "Test", summary: "Test", programme: "flash", language: "en", publishedAt: at,
  presenter: "Test", disclosure: "Synthetic voice", topics: ["models"],
  audio: { url: "/ssk-ai/broadcast/missing.mp3", mime: "audio/mpeg", durationSeconds: 20, bytes: 123, sha256: hash, rights: "Test" },
  chapters: [{ id: "one", title: "Test", startSeconds: 0, narration: "Test", sourceIds: ["a"] }],
  sources: { a: { title: "Fixture", publisher: "Fixture", url: "https://example.com", accessedAt: at } },
  corrections: [], status: "published",
  approval: { editorial: { by: "Test", at }, media: { by: "Test", at, sha256: [hash] } },
};
const video = { ...good.audio, url: "/test.mp4", mime: "video/mp4", sha256: other, width: 1080, height: 1920 };
const withVideo = { ...good, video, captions: { url: "/test.vtt", language: "en" }, approval: { ...good.approval, media: { ...good.approval.media, sha256: [hash, other] } } };
const rejects = (record, reason) => {
  const errors = validateEpisodes([record].flat());
  assert.ok(errors.some((e) => e.includes(reason)), `expected "${reason}", got ${JSON.stringify(errors)}`);
};
const approve = (stage, change) => ({ ...good, approval: { ...good.approval, [stage]: { ...good.approval[stage], ...change } } });

assert.deepEqual(validateEpisodes([good]), []);
assert.deepEqual(validateEpisodes([withVideo]), []);
rejects([good, good], "duplicate");
rejects({ ...good, chapters: [{ ...good.chapters[0], startSeconds: 20 }] }, "timing");
rejects({ ...good, sources: {} }, "source");
rejects({ ...withVideo, captions: undefined }, "captions");
rejects({ ...withVideo, video: { ...video, height: 0 } }, "width and height");
rejects({ ...good, approval: { editorial: true, media: true } }, "needs a name and date");
rejects({ ...good, approval: undefined }, "needs a name and date");
rejects(approve("editorial", { by: " " }), "editorial approval needs");
rejects(approve("media", { at: "yesterday" }), "media approval needs");
rejects(approve("editorial", { at: later }), "dated after release");
rejects({ ...good, audio: { ...good.audio, sha256: other } }, "does not match the current files");
rejects({ ...withVideo, approval: good.approval }, "does not match the current files");
rejects({ ...good, modifiedAt: later }, "new editorial approval");
assert.deepEqual(validateEpisodes([{ ...approve("editorial", { at: later }), modifiedAt: later }]), []);
assert.ok((await checkFiles([good]))[0]?.includes("cannot open audio"));

console.log(`Broadcast registry, approvals and media files passed (${episodes.length} published).`);
