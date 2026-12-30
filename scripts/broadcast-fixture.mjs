/**
 * Puts one temporary episode in the registry, so CI can build and check a published
 * state before a real one exists. It edits the working copy, so it only runs in CI
 * or with --local. Undo a local run with:
 *
 *   git checkout -- lib/ssk-ai/broadcast/episodes.ts && rm -r public/ssk-ai/broadcast/ci-fixture
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const FIXTURE_SLUG = "ci-fixture";

function install() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  // One second of silence: 38 MPEG-1 Layer III frames, 128 kbps, 44.1 kHz.
  const frame = Buffer.alloc(417);
  frame.set([0xff, 0xfb, 0x90, 0x00]);
  const audio = Buffer.concat(Array(38).fill(frame));
  const sha256 = createHash("sha256").update(audio).digest("hex");
  const folder = `/ssk-ai/broadcast/${FIXTURE_SLUG}`;
  mkdirSync(path.join(root, "public", folder), { recursive: true });
  writeFileSync(path.join(root, "public", folder, "audio.mp3"), audio);

  const at = "2026-12-30T00:00:00Z";
  const episode = {
    slug: FIXTURE_SLUG, title: "CI test episode", summary: "Not a real broadcast.", programme: "flash", language: "en", publishedAt: at,
    presenter: "CI", disclosure: "Test data", topics: ["models"],
    audio: { url: `${folder}/audio.mp3`, mime: "audio/mpeg", durationSeconds: 1, bytes: audio.length, sha256, rights: "Generated silence" },
    chapters: [{ id: "test", title: "Test", startSeconds: 0, narration: "Test narration.", sourceIds: ["a"] }],
    sources: { a: { title: "Example", publisher: "Example", url: "https://example.com", accessedAt: at } },
    corrections: [], status: "published",
    approval: { editorial: { by: "CI", at }, media: { by: "CI", at, sha256: [sha256] } },
  };
  const file = path.join(root, "lib/ssk-ai/broadcast/episodes.ts");
  const source = readFileSync(file, "utf8");
  const registry = /\/\* registry:start \*\/[\s\S]*?\/\* registry:end \*\//;
  if (!registry.test(source)) throw new Error("The registry markers are missing from episodes.ts.");
  writeFileSync(file, source.replace(registry, () => `/* registry:start */\nconst episodes: readonly BroadcastEpisode[] = [${JSON.stringify(episode)}];\n/* registry:end */`));
  console.log("Temporary CI episode added. Do not commit it.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.env.CI && !process.argv.includes("--local")) {
    console.error("This edits the registry. Run it in CI, or pass --local.");
    process.exit(1);
  }
  install();
}
