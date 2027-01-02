// The store texts: every field there and within the console limits, and the checker really fails.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load, problems, bytes } from "../scripts/lib/listings.mjs";

const md = (f) => readFileSync(new URL(`../docs/${f}`, import.meta.url), "utf8");

test("all seven apps have every field within its limit", () => {
  const all = load();
  assert.equal(all.length, 7);
  assert.deepEqual(problems(all), []);
});

test("the Houzs ERP type-by-type table says what its summary column says", () => {
  const { dataSafety, dataDetail } = load().find((a) => a.dir === "houzs-erp");
  assert.equal(dataDetail.length, 38);
  const yes = (type) => dataDetail.find((r) => r[0] === type)?.[1] === "yes";
  // One summary row can stand for several of Google's types.
  const stands = {
    "Personal info: name": ["Personal info: Name"],
    "Personal info: email address": ["Personal info: Email address"],
    "Personal info: user IDs": ["Personal info: User IDs"],
    "Personal info: address": ["Personal info: Address"],
    "Personal info: phone number": ["Personal info: Phone number"],
    "Personal info: race and ethnicity; religious beliefs": ["Personal info: Race and ethnicity", "Personal info: Political or religious beliefs"],
    "Personal info: other info": ["Personal info: Other info"],
    "Financial info: user payment info": ["Financial info: User payment info"],
    "Financial info: other financial info": ["Financial info: Other financial info"],
    "Health and fitness: health info": ["Health and fitness: Health info"],
    "Location: approximate and precise": ["Location: Approximate location", "Location: Precise location"],
    "Messages: emails": ["Messages: Emails"],
    "Messages: other in-app messages": ["Messages: Other in-app messages"],
    "Photos and videos: photos": ["Photos and videos: Photos"],
    "Photos and videos: videos": ["Photos and videos: Videos"],
    "Audio files: voice or sound recordings": ["Audio files: Voice or sound recordings"],
    "Files and docs": ["Files and docs: Files and docs"],
    "Calendar: calendar events": ["Calendar: Calendar events"],
    Contacts: ["Contacts: Contacts"],
    "App activity: app interactions": ["App activity: App interactions"],
    "App activity: other user-generated content": ["App activity: Other user-generated content"],
    "App info and performance: crash logs, diagnostics": ["App info and performance: Crash logs", "App info and performance: Diagnostics"],
  };
  assert.equal(dataSafety.length, Object.keys(stands).length);
  for (const [label, answer] of dataSafety) {
    const types = stands[label.replace(/ \([^)]*\)$/, "")];
    assert.ok(types, label);
    for (const type of types) assert.equal(yes(type), answer === "yes", type);
  }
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
