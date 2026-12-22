/**
 * Reproducible browser checks for Weekly No. 19 Mission Lab.
 *
 * Prerequisites: a production server for this branch, Playwright, and Chromium.
 *   BASE_URL=http://127.0.0.1:3000 node scripts/week3-browser-check.cjs
 *
 * Playwright is not a site dependency. From a scratch directory:
 *   npm init -y && npm install playwright
 *   CHROMIUM_PATH=/usr/local/bin/google-chrome node /path/to/scripts/week3-browser-check.cjs
 */
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const URL = `${BASE}/ssk-ai/tech-news/ai-technology-updates-december-15-21-2026`;
const OUT = process.env.CHECK_OUT || "/tmp/pw/shots";
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
    args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
  });
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, acceptDownloads: true });
  await page.addInitScript(() => {
    window.__audioStarts = 0;
    window.__audioStops = 0;
    const start = OscillatorNode.prototype.start;
    const stop = OscillatorNode.prototype.stop;
    OscillatorNode.prototype.start = function (...args) {
      window.__audioStarts += 1;
      return start.apply(this, args);
    };
    OscillatorNode.prototype.stop = function (...args) {
      window.__audioStops += 1;
      return stop.apply(this, args);
    };
  });
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  let n = 0;
  const lines = [];
  const check = (cond, msg) => {
    assert.ok(cond, msg);
    n += 1;
    const line = `PASS ${n}: ${msg}`;
    lines.push(line);
    console.log(line);
  };
  const click = async (name) => page.getByRole("button", { name, exact: true }).click();
  const nav = () => page.locator(".ssk-mlab__nav button");
  const progress = async () => page.locator(".ssk-mlab__progress strong").innerText();
  const feedback = async () => page.locator(".ssk-mlab__feedback").innerText();
  const audioCounts = async () =>
    page.evaluate(() => ({ starts: window.__audioStarts || 0, stops: window.__audioStops || 0 }));
  const audioStatus = async () => page.locator(".ssk-mlab__stage p[role=status]").innerText();

  await page.goto(URL, { waitUntil: "networkidle" });
  check(page.url().includes("/ssk-ai/tech-news/ai-technology-updates-december-15-21-2026"), "actual URL");
  check((await page.locator("h1").innerText()).includes("AI in Motion"), "h1");
  check((await page.locator("#mission-lab").count()) === 1, "mission lab present");
  check((await progress()).startsWith("0 of 7"), "initial progress");
  check((await page.locator(".ssk-mlab__brand img").count()) === 1, "original logo rendered");
  const logoSrc = await page.locator(".ssk-mlab__brand img").getAttribute("src");
  check(logoSrc && logoSrc.includes("ssk-logo.png"), "logo src");

  const html = await page.content();
  check(html.includes('"datePublished":"2026-12-21"'), "datePublished reflects the approved early release on December 21");
  check(html.includes("The Mission Lab itself does not call the network or store your inputs"), "privacy statement scoped to Mission Lab");
  check(!html.includes("nothing on this page calls the network"), "page does not claim the whole page makes no network calls");

  const cover = page.locator(".ssk-issue-hero img, .ssk-figure--photo img").first();
  const coverBox = await cover.boundingBox();
  check(coverBox && coverBox.width > 200, "cover visible");
  const coverNatural = await cover.evaluate((img) => ({ w: img.naturalWidth, h: img.naturalHeight, complete: img.complete }));
  check(coverNatural.complete && coverNatural.w > 0, "cover loaded");
  check(Math.abs(coverNatural.w / coverNatural.h - 1600 / 900) < 0.05, "cover aspect 16:9");

  const storyIds = [
    "openai-voyager",
    "live-duplex",
    "lyria-4",
    "model-hardware-standard",
    "claude-conjectures",
    "open-weights",
    "helium-claude-56",
  ];
  for (const id of storyIds) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
  }
  await page.locator("#mission-lab").scrollIntoViewIfNeeded();
  const imageUrls = [
    "/ssk-ai/2026-12-22/00-december-week3-cover.webp",
    "/ssk-ai/2026-12-22/01-voyager.webp",
    "/ssk-ai/2026-12-22/02-live-vision.webp",
    "/ssk-ai/2026-12-22/03-lyria.webp",
    "/ssk-ai/2026-12-22/04-hardware.webp",
    "/ssk-ai/2026-12-22/05-conjectures.webp",
    "/ssk-ai/2026-12-22/06-local-ai.webp",
    "/ssk-ai/2026-12-22/06b-moe-metaphor.webp",
    "/ssk-ai/2026-12-22/07-helium.webp",
    "/ssk-ai/2026-12-22/09-december-week3-social-1200x630.webp",
    "/ssk-ai/2026-12-22/ssk-logo.png",
  ];
  for (const src of imageUrls) {
    const res = await page.request.get(BASE + src);
    check(res.ok(), "image HTTP " + src + " " + res.status());
  }
  const visibleBroken = await page.evaluate(() =>
    [...document.images]
      .filter((img) => img.getClientRects().length > 0 && img.naturalWidth === 0)
      .map((img) => img.alt || img.src),
  );
  check(visibleBroken.length === 0, "visible broken images " + visibleBroken.join(", "));

  await click("Design around a public API that has not been announced.");
  check((await feedback()).includes("Not supported"), "wrong frontier");
  check((await progress()).startsWith("0 of"), "wrong does not complete");
  await click("Publish an untested claim that the new model is better.");
  check((await feedback()).includes("Not supported"), "second wrong frontier");
  await click("Build a baseline, test suite and review process with available models.");
  check((await progress()).startsWith("1 of"), "frontier complete");

  await nav().nth(1).click();
  await click("Full-duplex");
  await click("Play timeline");
  await page.waitForTimeout(300);
  await click("Pause");
  await click("Next step");
  await click("Reset timeline");
  await click("Which mode can consider a correction while speaking? Turn-based.");
  check((await feedback()).includes("Turn-taking"), "wrong timeline");
  await click("Which mode can consider a correction while speaking? Full-duplex.");
  check((await progress()).startsWith("2 of"), "timeline complete");

  await nav().nth(2).click();
  check((await page.locator(".ssk-mlab__stage").innerText()).includes("Playback is optional"), "no autoplay copy");
  check(await page.getByRole("button", { name: "Stop", exact: true }).isDisabled(), "stop disabled before play");
  await click("Bass on");
  check(await page.getByRole("button", { name: "Confirm preserved melody", exact: true }).isEnabled(), "stem toggle");
  await click("Play loop");
  await page.waitForTimeout(500);
  check((await audioStatus()).includes("Playing") || (await audioStatus()).includes("Visual playback"), "audio status after play");
  const playing = await audioCounts();
  check(playing.starts > 0, "play starts oscillators " + playing.starts);
  await click("Stop");
  check((await audioStatus()).includes("Stopped"), "stopped");
  const stopped = await audioCounts();
  await page.waitForTimeout(400);
  const afterStop = await audioCounts();
  check(afterStop.starts === stopped.starts, "stop prevents further oscillator starts");

  await click("Play loop");
  await page.waitForTimeout(350);
  const replay = await audioCounts();
  check(replay.starts > afterStop.starts, "replay starts oscillators again");
  await click("Stop");
  check(await page.getByRole("button", { name: "Play loop", exact: true }).isEnabled(), "replay can stop");

  await page.getByRole("button", { name: "Play loop", exact: true }).click();
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await page.getByRole("button", { name: "Play loop", exact: true }).click();
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await page.waitForTimeout(400);
  const rapid = await audioCounts();
  await page.waitForTimeout(400);
  const rapidLater = await audioCounts();
  check(rapidLater.starts === rapid.starts, "rapid Play/Stop leaves playback stopped");
  check(await page.getByRole("button", { name: "Play loop", exact: true }).isEnabled(), "rapid Play/Stop restores Play");

  await click("Play loop");
  await page.waitForTimeout(250);
  await nav().nth(3).click();
  check((await page.locator(".ssk-mlab__mission-title").innerText()) === "Hardware gate", "navigation during audio");
  const navStop = await audioCounts();
  await page.waitForTimeout(400);
  const navLater = await audioCounts();
  check(navLater.starts === navStop.starts, "navigation stops oscillator starts");
  await nav().nth(2).click();
  check(await page.getByRole("button", { name: "Play loop", exact: true }).isEnabled(), "audio stopped on navigation");

  await click("Play loop");
  await page.waitForTimeout(250);
  await click("Reset all missions");
  check((await progress()).startsWith("0 of"), "reset during playback clears progress");
  const resetStop = await audioCounts();
  await page.waitForTimeout(400);
  const resetLater = await audioCounts();
  check(resetLater.starts === resetStop.starts, "reset stops oscillator starts");
  await nav().nth(2).click();
  check(await page.getByRole("button", { name: "Stop", exact: true }).isDisabled(), "reset leaves music stopped");

  await click("Bass on");
  await click("Confirm preserved melody");
  check((await progress()).startsWith("1 of"), "music complete after reset");

  await nav().nth(3).click();
  const cards = page.locator(".ssk-mlab__card");
  await cards.nth(0).getByRole("button", { name: "Deny", exact: true }).click();
  check((await cards.nth(0).innerText()).includes("Try again"), "hardware wrong");
  await cards.nth(0).getByRole("button", { name: "Allow read", exact: true }).click();
  await cards.nth(1).getByRole("button", { name: "Allow read", exact: true }).click();
  check((await cards.nth(1).innerText()).includes("Try again"), "hardware second wrong");
  await cards.nth(1).getByRole("button", { name: "Review", exact: true }).click();
  await cards.nth(2).getByRole("button", { name: "Deny", exact: true }).click();
  check((await progress()).startsWith("2 of"), "hardware complete");

  await nav().nth(4).click();
  const ev = page.locator(".ssk-mlab__card");
  await ev.nth(0).getByRole("button", { name: "Conjecture", exact: true }).click();
  check((await ev.nth(0).innerText()).includes("Try again"), "evidence wrong");
  await ev.nth(0).getByRole("button", { name: "Observation", exact: true }).click();
  await ev.nth(1).getByRole("button", { name: "Conjecture", exact: true }).click();
  await ev.nth(2).getByRole("button", { name: "Replicated result", exact: true }).click();
  check((await progress()).startsWith("3 of"), "evidence complete");

  await nav().nth(5).click();
  check((await page.locator(".ssk-mlab__metric strong").first().innerText()) === "15.0 GB", "base memory");
  await page.locator(".ssk-mlab select").nth(0).selectOption({ index: 1 });
  check((await page.locator(".ssk-mlab__metric strong").first().innerText()) === "47.5 GB", "Nano raw memory");
  await page.locator(".ssk-mlab select").nth(1).selectOption("16");
  check((await page.locator(".ssk-mlab__metric strong").first().innerText()) === "190.0 GB", "precision");
  await click("An MoE model with 6.7B active always fits a 16 GB device.");
  check((await feedback()).includes("47.5 GB"), "wrong fit");
  await click("Total weights and runtime overhead must be checked, not only active parameters.");
  check((await progress()).startsWith("4 of"), "fit complete");

  await nav().nth(6).click();
  await click("Workflow A");
  check((await feedback()).includes("Try again"), "wrong batch 1");
  await click("Workflow B");
  check((await feedback()).includes("Now try the other batch"), "batch 1 correct");
  await click("Batch 2");
  await click("Workflow B");
  check((await feedback()).includes("Try again"), "wrong batch 2");
  await click("Workflow A");
  check((await progress()).startsWith("5 of"), "remaining missions complete");

  await nav().nth(0).click();
  await click("Build a baseline, test suite and review process with available models.");
  await nav().nth(1).click();
  await click("Which mode can consider a correction while speaking? Full-duplex.");
  check((await progress()).startsWith("7 of"), "all complete");

  const downloadPromise = page.waitForEvent("download");
  await click("Download record");
  const download = await downloadPromise;
  check(download.suggestedFilename() === "ssk-ai-week3-mission-record.txt", "download name");
  const downloadPath = await download.path();
  const record = fs.readFileSync(downloadPath, "utf8");
  check(record.includes("Completed: 7/7"), "download content");
  check(!/email|password|@/.test(record), "download has no personal info");

  for (const width of [360, 390, 1200]) {
    await page.setViewportSize({ width, height: 800 });
    for (let i = 0; i < 7; i++) {
      await nav().nth(i).click();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      check(overflow, `overflow ${width} mission ${i} sw=${await page.evaluate(() => document.documentElement.scrollWidth)}`);
    }
  }

  await page.setViewportSize({ width: 1200, height: 900 });
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await nav().nth(0).click();
  await page.screenshot({ path: `${OUT}/desktop-dark-mission1.png`, fullPage: false });
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  await page.screenshot({ path: `${OUT}/desktop-light-mission1.png`, fullPage: false });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${OUT}/mobile-390.png`, fullPage: false });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.screenshot({ path: `${OUT}/mobile-360.png`, fullPage: false });

  await page.setViewportSize({ width: 1200, height: 900 });
  await page.locator("#mission-lab").scrollIntoViewIfNeeded();
  await nav().nth(0).focus();
  check(await nav().nth(0).evaluate((el) => el === document.activeElement), "keyboard focus mission nav");
  await page.keyboard.press("Enter");
  check((await page.locator(".ssk-mlab__mission-title").innerText()) === "Frontier access", "keyboard activate");

  await click("Reset all missions");
  check((await progress()).startsWith("0 of"), "reset");
  check(await page.getByRole("button", { name: "Download record", exact: true }).isDisabled(), "download disabled after reset");

  const sourceCount = await page.locator("a[href^='https://']").count();
  check(sourceCount >= 11, "source links " + sourceCount);

  await nav().nth(2).click();
  await click("Play loop");
  await page.waitForTimeout(300);
  const beforeLeave = await audioCounts();
  check(beforeLeave.starts > 0, "playback active before leaving the page");
  await page.goto(`${BASE}/ssk-ai/tech-news`, { waitUntil: "domcontentloaded" });
  check(errs.length === 0, "unmount during playback raises no page error");

  check(errs.length === 0, "browser errors " + errs.join("; "));
  const summary = `PASS ${n} checks`;
  console.log(summary);
  fs.writeFileSync(`${OUT}/week3-browser-check.log`, lines.concat(summary).join("\n") + "\n");
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
