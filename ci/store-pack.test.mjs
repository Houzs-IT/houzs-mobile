// The submission folders, built from made-up pictures.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pack } from "../scripts/store-pack.mjs";
import { load, notReady } from "../scripts/lib/listings.mjs";
import { appleSets, googleSets } from "../scripts/lib/pictures.mjs";
import { fakePictures, fakePng } from "./fake-pictures.mjs";

test("writes a folder per app, keeps a filled-in sign-in, refuses bad pictures", () => {
  const tmp = mkdtempSync(join(tmpdir(), "pack-"));
  const pictures = join(tmp, "pictures");
  const out = join(tmp, "out");
  for (const app of load()) fakePictures(pictures, app.dir, [...appleSets, ...googleSets]);

  // Houzs Venture is not ready for a store, so it gets no folder and holds nobody up.
  assert.deepEqual(Object.keys(notReady), ["houzs-venture"]);
  assert.equal(pack(out, pictures), 6);
  assert.ok(!readdirSync(out).includes("houzs-venture"));
  const apple = join(out, "hookka-worker", "apple");
  assert.equal(readFileSync(join(apple, "01-name.txt"), "utf8"), "Hookka Worker\n");
  assert.equal(readdirSync(join(apple, "screenshots", "iphone")).length, 5);
  assert.equal(readdirSync(join(apple, "screenshots", "iphone-large")).length, 5);
  assert.equal(readdirSync(join(out, "connects", "google", "tablet-screenshots-9x16")).length, 5);
  for (const set of googleSets.filter((s) => s.folder.includes("tablet"))) assert.equal(set.width * 16, set.height * 9, "tablet pictures are 9:16");
  const google = (app, file) => readFileSync(join(out, app, "google", file), "utf8");
  assert.match(google("houzs-erp", "09-content-rating.txt"), /Yes  Shares the user's current precise location/);
  assert.match(google("connects", "09-content-rating.txt"), /No   Shares the user's current precise location/);
  assert.match(google("houzs-erp", "10-data-safety-detail.txt"), /App activity: App interactions\n  Collected: yes\. Shared: no\. Ephemeral: no\. Required\. Purposes: App functionality, Analytics\./);
  assert.match(readFileSync(join(apple, "12-review-notes.txt"), "utf8"), /attached sample QR: sample\.png/);
  assert.match(readFileSync(join(apple, "sign-in.txt"), "utf8"), /Password:  _{6,}/);

  writeFileSync(join(apple, "sign-in.txt"), "typed by the owner\n");
  pack(out, pictures);
  assert.equal(readFileSync(join(apple, "sign-in.txt"), "utf8"), "typed by the owner\n");

  const one = join(pictures, "houzs-hr", "ipad", "3.png");
  writeFileSync(one, fakePng(2064, 2752, 6));
  assert.throws(() => pack(out, pictures), /3\.png: has an alpha channel/);
  writeFileSync(one, fakePng(2048, 2732, 2));
  assert.throws(() => pack(out, pictures), /3\.png: 2048x2732, expected 2064x2752/);
  rmSync(one);
  assert.throws(() => pack(out, pictures), /houzs-hr\/ipad: 4 pictures, expected 5/);
  rmSync(tmp, { recursive: true });
});
