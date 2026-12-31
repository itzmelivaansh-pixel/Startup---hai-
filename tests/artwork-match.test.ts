import assert from "node:assert/strict";
import { test } from "node:test";
import { artAt, normalise, pickMatch } from "../src/lib/artwork-match.ts";

const c = (title: string, artist: string) => ({ title, artist, src: `${title}|${artist}`, link: "" });

test("ignores punctuation, editions and release type", () => {
  assert.equal(normalise("cold/mess"), "cold mess");
  assert.equal(normalise("Dev - EP"), "dev");
  assert.equal(normalise("Dil Se.. (Original Motion Picture Soundtrack)"), "dil se");
});
test("prefers the exact title over a longer one", () => {
  const list = [c("DAMN. COLLECTORS EDITION.", "Kendrick Lamar"), c("DAMN.", "Kendrick Lamar")];
  assert.equal(pickMatch(list, "DAMN.", "Kendrick Lamar")?.title, "DAMN.");
});
test("rejects the right title by the wrong artist", () => {
  assert.equal(pickMatch([c("Blonde", "Lofi Covers")], "Blonde", "Frank Ocean"), undefined);
  assert.equal(pickMatch([c("Blonde", "")], "Blonde", "Frank Ocean"), undefined);
});
test("matches soundtracks on title when credits differ", () => {
  const list = [c("Aashiqui 2 (Original Motion Picture Soundtrack)", "Mithoon")];
  assert.equal(pickMatch(list, "Aashiqui 2", "Arijit Singh"), undefined);
  assert.ok(pickMatch(list, "Aashiqui 2", "Arijit Singh", true));
});
test("asks each source for the size that will be shown", () => {
  assert.equal(artAt("https://x/cover.jpg/1000x1000bb.jpg", 250), "https://x/cover.jpg/250x250bb.jpg");
  assert.equal(artAt("https://x/1000x1000-000000-80-0-0.jpg", 500), "https://x/500x500-000000-80-0-0.jpg");
  assert.equal(artAt("https://coverartarchive.org/release-group/a/front-500", 1000), "https://coverartarchive.org/release-group/a/front-1200");
});
