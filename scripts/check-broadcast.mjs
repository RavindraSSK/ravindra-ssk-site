import assert from "node:assert/strict";
import { getBroadcastEpisodes, validateEpisodes } from "../lib/ssk-ai/broadcast/episodes.ts";
assert.deepEqual(validateEpisodes(getBroadcastEpisodes()), []);
// In-memory test fixture only; never added to the public registry.
const test = { slug:"test", title:"Test", summary:"Test", programme:"bulletin", language:"en", publishedAt:"2026-12-30T00:00:00Z", presenter:"Test", disclosure:"Synthetic voice", topics:["models"], audio:{url:"/test.mp3",mime:"audio/mpeg",durationSeconds:20,bytes:123,sha256:"a".repeat(64),rights:"Test"}, chapters:[{id:"one",title:"Test",startSeconds:0,narration:"Test",sourceIds:["a"]}],sources:{a:{title:"Fixture",publisher:"Fixture",url:"https://example.com",accessedAt:"2026-12-30T00:00:00Z"}},corrections:[],status:"published",approval:{editorial:true,media:true}};
assert.deepEqual(validateEpisodes([test]), []);
assert.ok(validateEpisodes([test,test]).some(e=>e.includes("duplicate")));
assert.ok(validateEpisodes([{...test, chapters:[{...test.chapters[0],startSeconds:20}]}]).some(e=>e.includes("timing")));
assert.ok(validateEpisodes([{...test, sources:{}}]).some(e=>e.includes("source")));
assert.ok(validateEpisodes([{...test, approval:{editorial:false,media:true}}]).some(e=>e.includes("approved")));
assert.ok(validateEpisodes([{...test, video:{...test.audio,mime:"video/mp4"}}]).some(e=>e.includes("captions")));
console.log("Broadcast registry and validation checks passed.");
