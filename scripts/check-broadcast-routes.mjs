/**
 * Checks the broadcast pages of a running build. What is right depends on the registry:
 * empty means noindex and no sitemap entry; published means indexed, listed and playable.
 *
 *   npm run build && npm run start -- --port 3100
 *   node scripts/check-broadcast-routes.mjs http://127.0.0.1:3100
 */
import assert from "node:assert/strict";

import { BROADCAST_PATH, PROGRAMMES, episodePath, getBroadcastEpisodes, getVisibleProgrammes } from "../lib/ssk-ai/broadcast/episodes.ts";

const base = process.argv[2] ?? "http://127.0.0.1:3100";
const get = (path, init) => fetch(base + path, init);
const read = async (path) => {
  const response = await get(path);
  assert.equal(response.status, 200, `${path} answered ${response.status}`);
  return response.text();
};

for (let attempt = 0; ; attempt++) {
  try { await get("/ssk-ai"); break; }
  catch (error) { if (attempt === 60) throw error; await new Promise((done) => setTimeout(done, 1000)); }
}

const episodes = getBroadcastEpisodes();
const landing = await read(BROADCAST_PATH);
const sitemap = await read("/sitemap.xml");
const noindex = (html) => /<meta name="robots" content="[^"]*noindex/.test(html);
const listed = (path) => sitemap.includes(`${path}</loc>`);

assert.ok((await read("/ssk-ai")).includes(`href="${BROADCAST_PATH}"`), "the hub does not link to Broadcast");
assert.equal((await get(`${BROADCAST_PATH}/not-published`)).status, 404, "an unknown episode must be a 404");

const visible = getVisibleProgrammes().map((p) => p.id);
for (const { id, name } of PROGRAMMES) {
  assert.equal(landing.includes(`<h3>${name}</h3>`), visible.includes(id), `${name} should ${visible.includes(id) ? "" : "not "}be on the page`);
}

assert.equal(noindex(landing), episodes.length === 0, "wrong indexing rule on the landing page");
assert.equal(listed(BROADCAST_PATH), episodes.length > 0, "wrong sitemap entry for the landing page");
if (!episodes.length) {
  assert.ok(landing.includes("No episodes have been published yet"), "the empty state is missing");
  assert.ok(!sitemap.includes(BROADCAST_PATH), "the sitemap lists an unpublished broadcast");
}

for (const e of episodes) {
  const path = episodePath(e.slug);
  const page = await read(path);
  assert.ok(landing.includes(`href="${path}"`), `${path} is not in the archive`);
  assert.ok(listed(path), `${path} is not in the sitemap`);
  assert.ok(!noindex(page), `${path} is noindex`);
  assert.ok(page.includes("<audio") && page.includes(e.audio.url), `${path} has no audio player`);
  assert.equal(page.includes("<video"), Boolean(e.video), `${path} has the wrong video player`);
  for (const media of [e.audio, e.video]) {
    if (!media?.url.startsWith("/")) continue;
    const part = await get(media.url, { headers: { Range: "bytes=0-99" } });
    assert.equal(part.status, 206, `${media.url} does not support seeking`);
    assert.ok(part.headers.get("content-type")?.startsWith(media.mime), `${media.url} is served as ${part.headers.get("content-type")}`);
  }
}
console.log(`Broadcast pages passed (${episodes.length ? `${episodes.length} published` : "empty archive"}).`);
