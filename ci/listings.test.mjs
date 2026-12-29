// The store texts: every field there and within the console limits, and the checker really fails.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load, problems, bytes } from "../scripts/lib/listings.mjs";

const md = (f) => readFileSync(new URL(`../docs/${f}`, import.meta.url), "utf8");

test("all six apps have every field within its limit", () => {
  const all = load();
  assert.equal(all.length, 6);
  assert.deepEqual(problems(all), []);
});

test("over-long and missing fields are reported", () => {
  const listings = md("store-listings.md");
  const forms = md("store-forms.md");
  const bad = (a, b = forms) => problems(load(a, b)).join("\n");
  assert.match(bad(listings.replace("- Subtitle: Clock in, job cards and pay", "- Subtitle: Clock in, job cards, leave and pay")), /hookka-worker: apple subtitle is 34 characters, limit 30/);
  // 34 three-byte characters: 34 characters but 102 bytes.
  assert.match(bad(listings.replace(/^- Keywords: factory.*$/m, `- Keywords: ${"厂".repeat(34)}`)), /hookka-worker: apple keywords is 102 bytes, limit 100/);
  assert.match(bad(listings.replace("Google short description: Staff app for Hookka factory", "Google short description: The one and only official staff app for Hookka factory")), /hookka-worker: google short is \d+ characters, limit 80/);
  assert.match(bad(listings.replace(/^- Promotional text: The office.*\n/m, "")), /hookka-erp: apple promo is missing/);
  assert.match(bad(listings, forms.replace("### Connects\n", "### Other\n")), /connects: apple reviewNote is missing/);
  const long = forms.replace("Sign-in: staff email and password.", `Sign-in: ${"é".repeat(1000)} staff email and password.`);
  assert.match(bad(listings, long), /connects: apple reviewNote is \d+ bytes, limit 4000/);
  assert.equal(bytes("é"), 2);
});
