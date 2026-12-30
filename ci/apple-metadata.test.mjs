// apple-metadata.mjs against a fake App Store Connect on this machine. It shows the script agrees with our
// reading of Apple's documentation, not that Apple accepts it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { generateKeyPairSync, verify } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { main } from "../scripts/apple-metadata.mjs";
import { appleSets } from "../scripts/lib/pictures.mjs";
import { fakePictures, fakePng } from "./fake-pictures.mjs";

const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const rel = (id, type) => ({ data: { type, id } });

function fakeApple({ duo = true } = {}) {
  let n = 0;
  const id = (p) => `${p}-${++n}`;
  const log = [];
  const problems = [];
  const s = {
    app: { type: "apps", id: "app1", attributes: { bundleId: "com.hookka.worker", primaryLocale: "en-US", contentRightsDeclaration: null } },
    info: { type: "appInfos", id: "info1", attributes: { state: "PREPARE_FOR_SUBMISSION" } },
    categories: {},
    rating: { type: "ageRatingDeclarations", id: "rating1", attributes: {} },
    infoLocs: [], versions: [], versionLocs: [], detail: null, images: [], placements: [],
    price: null, availability: null, territories: [],
    build: { type: "builds", id: "build1", attributes: { usesNonExemptEncryption: null } },
    uploaded: new Map(),
  };
  const groups = [
    ["PHONE_L", "IPHONE_DYNAMIC_ISLAND_LARGE_DISPLAY", "IPHONE_APP_STORE", ["s-iphone-large"]],
    ["PHONE_M", "IPHONE_DYNAMIC_ISLAND_MEDIUM_DISPLAY", "IPHONE_APP_STORE", ["s-iphone"]],
    ...(duo ? [["PHONE_DUO", "IPHONE_DUO", "IPHONE_APP_STORE", ["s-iphone-duo-closed", "s-iphone-duo-open"]]] : []),
    ["PAD_13", "IPAD_13_DISPLAY", "IPAD_APP_STORE", ["s-ipad"]],
  ];
  const ref = {
    features: [{ featureId: "APP_STORE_VERSIONS", placementPolicies: [{ placementType: "APP_SCREENSHOT", groupLimits: [{ groupIds: groups.map((g) => g[0]), maxCount: 10 }] }] }],
    placementProfileGroups: groups.map(([g, d, p]) => ({ placementProfileGroupId: g, displayClassId: d, platform: p })),
    imageSpecs: appleSets.map((a) => ({ specId: `s-${a.folder}`, compatiblePlacementTypes: ["APP_SCREENSHOT"], dimensions: { minWidth: a.width, maxWidth: a.width, minHeight: a.height, maxHeight: a.height } })),
    placementTypes: [{ placementTypeId: "APP_SCREENSHOT", specMappings: groups.map((g) => ({ placementGroupId: g[0], specs: g[3] })) }],
  };

  const routes = [
    ["GET", /^\/v1\/apps$/, () => ({ data: [s.app] })],
    ["PATCH", /^\/v1\/apps\/app1$/, (b) => Object.assign(s.app.attributes, b.data.attributes)],
    ["GET", /^\/v1\/apps\/app1\/appInfos$/, () => ({ data: [s.info] })],
    ["GET", /^\/v1\/appInfos\/info1\/(primary|secondary)Category$/, (b, m) => ({ data: s.categories[`${m[1]}Category`] ?? null })],
    ["PATCH", /^\/v1\/appInfos\/info1$/, (b) => { for (const [k, v] of Object.entries(b.data.relationships)) s.categories[k] = v.data; }],
    ["GET", /^\/v1\/appInfos\/info1\/appInfoLocalizations$/, () => ({ data: s.infoLocs })],
    ["POST", /^\/v1\/appInfoLocalizations$/, (b) => add(s.infoLocs, b, "il")],
    ["GET", /^\/v1\/appInfos\/info1\/ageRatingDeclaration$/, () => ({ data: s.rating })],
    ["PATCH", /^\/v1\/ageRatingDeclarations\/rating1$/, (b) => Object.assign(s.rating.attributes, b.data.attributes)],
    ["GET", /^\/v1\/apps\/app1\/appStoreVersions$/, () => ({ data: s.versions })],
    ["POST", /^\/v1\/appStoreVersions$/, (b) => { const r = add(s.versions, b, "ver"); r.data.attributes.appVersionState = "PREPARE_FOR_SUBMISSION"; return r; }],
    ["GET", /^\/v1\/appStoreVersions\/[^/]+\/appStoreVersionLocalizations$/, () => ({ data: s.versionLocs })],
    ["POST", /^\/v1\/appStoreVersionLocalizations$/, (b) => add(s.versionLocs, b, "vl")],
    ["GET", /^\/v1\/appStoreVersions\/[^/]+\/appStoreReviewDetail$/, () => ({ data: s.detail })],
    ["POST", /^\/v1\/appStoreReviewDetails$/, (b) => ({ data: (s.detail = { ...b.data, id: id("rd") }) })],
    ["GET", /^\/v1\/appAssetLibraryRefData$/, () => ({ data: [{ id: "1", attributes: ref }] })],
    ["GET", /^\/v1\/apps\/app1\/assetLibrary$/, () => ({ data: { type: "appAssetLibraries", id: "lib1" } })],
    ["GET", /^\/v1\/appAssetLibraries\/lib1\/images$/, () => ({ data: s.images })],
    ["POST", /^\/v1\/appAssetLibraryImages$/, (b, m, host) => {
      const r = add(s.images, b, "img");
      const { fileSize } = r.data.attributes;
      const half = Math.floor(fileSize / 2);
      r.data.attributes.state = "AWAITING_UPLOAD";
      // Two parts, to see that offsets are honoured.
      r.data.attributes.uploadOperations = [[0, half], [half, fileSize - half]].map(([offset, length]) => ({ method: "PUT", url: `${host}/upload/${r.data.id}/${offset}`, offset, length, requestHeaders: [{ name: "Content-Type", value: "image/png" }] }));
      return r;
    }],
    ["GET", /^\/v1\/appAssetLibraryImages\/([^/]+)$/, (b, m) => ({ data: s.images.find((i) => i.id === m[1]) })],
    ["PATCH", /^\/v1\/appAssetLibraryImages\/([^/]+)$/, (b, m) => {
      const image = s.images.find((i) => i.id === m[1]);
      assert.deepEqual(b.data.attributes, { uploaded: true });
      assert.equal(s.uploaded.get(m[1]), image.attributes.fileSize, "all bytes arrived before the commit");
      image.attributes.state = "PREPARE_FOR_SUBMISSION";
    }],
    ["GET", /^\/v1\/appStoreVersionLocalizations\/[^/]+\/placements$/, () => ({ data: s.placements })],
    ["POST", /^\/v1\/appAssetLibraryPlacements$/, (b) => add(s.placements, b, "pl")],
    ["DELETE", /^\/v1\/appAssetLibraryPlacements\/([^/]+)$/, (b, m) => { s.placements = s.placements.filter((p) => p.id !== m[1]); }],
    ["POST", /^\/v1\/appAssetLibraryPlacementOrderingRequests$/, (b) => {
      const order = b.data.relationships.orderedPlacements.data.map((d) => d.id);
      const at = (p) => (order.indexOf(p.id) + 1 || 1e6);
      s.placements.sort((a, c) => at(a) - at(c));
      return { data: { id: id("or") } };
    }],
    ["GET", /^\/v1\/apps\/app1\/appPriceSchedule$/, () => (s.price ? { data: { id: "ps1" } } : 404)],
    ["GET", /^\/v1\/appPriceSchedules\/ps1\/manualPrices$/, () => ({ data: s.price.included, included: [{ type: "appPricePoints", id: "free", attributes: { customerPrice: "0.0" } }] })],
    ["GET", /^\/v1\/apps\/app1\/appPricePoints$/, () => ({ data: [{ id: "paid", attributes: { customerPrice: "4.9" } }, { id: "free", attributes: { customerPrice: "0.0" } }] })],
    ["POST", /^\/v1\/appPriceSchedules$/, (b) => ({ data: (s.price = b) })],
    ["GET", /^\/v1\/apps\/app1\/appAvailabilityV2$/, () => (s.availability ? { data: s.availability } : 404)],
    ["GET", /^\/v1\/territories$/, (b, m, host, url) => (url.searchParams.get("page") ? { data: [{ id: "SGP" }] } : { data: [{ id: "MYS" }, { id: "USA" }], links: { next: `${host}/v1/territories?page=2` } })],
    ["POST", /^\/v2\/appAvailabilities$/, (b) => {
      s.availability = { id: "av1", attributes: b.data.attributes };
      s.territories = b.included.map((t) => ({ id: id("ta"), attributes: t.attributes, relationships: t.relationships }));
      return { data: s.availability };
    }],
    ["GET", /^\/v2\/appAvailabilities\/av1\/territoryAvailabilities$/, () => ({ data: s.territories })],
    ["PATCH", /^\/v1\/territoryAvailabilities\/([^/]+)$/, (b, m) => Object.assign(s.territories.find((t) => t.id === m[1]).attributes, b.data.attributes)],
    ["GET", /^\/v1\/builds$/, () => ({ data: [s.build] })],
    ["PATCH", /^\/v1\/builds\/build1$/, (b) => Object.assign(s.build.attributes, b.data.attributes)],
    ["PATCH", /^\/v1\/(appInfoLocalizations|appStoreVersions|appStoreVersionLocalizations|appStoreReviewDetails)\/([^/]+)$/, (b, m) => {
      const all = [...s.infoLocs, ...s.versions, ...s.versionLocs, s.detail].filter(Boolean);
      Object.assign(all.find((r) => r.id === m[2]).attributes, b.data.attributes);
    }],
  ];
  function add(list, body, prefix) {
    const r = { ...body.data, id: id(prefix) };
    list.push(r);
    return { data: r };
  }

  const server = createServer((req, res) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const host = `http://${req.headers.host}`;
      const url = new URL(req.url, host);
      const raw = Buffer.concat(chunks);
      log.push({ method: req.method, path: url.pathname, body: raw.toString("latin1") });
      try {
        if (url.pathname.startsWith("/upload/")) {
          if (req.headers.authorization) problems.push("the API token was sent to an upload address");
          const key = url.pathname.split("/")[2];
          s.uploaded.set(key, (s.uploaded.get(key) ?? 0) + raw.length);
          return res.end();
        }
        const [head, claims, signature] = req.headers.authorization.slice(7).split(".");
        if (!verify("sha256", Buffer.from(`${head}.${claims}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(signature, "base64url"))) problems.push("bad token signature");
        const c = JSON.parse(Buffer.from(claims, "base64url"));
        if (c.aud !== "appstoreconnect-v1" || c.exp - c.iat > 1200) problems.push("bad token claims");
        for (const [method, pattern, run] of routes) {
          const m = method === req.method && url.pathname.match(pattern);
          if (!m) continue;
          const out = run(raw.length ? JSON.parse(raw) : undefined, m, host, url);
          if (out === 404) break;
          res.writeHead(req.method === "POST" ? 201 : 200, { "Content-Type": "application/json" });
          return res.end(out?.data !== undefined ? JSON.stringify(out) : "");
        }
        res.writeHead(404);
        res.end(JSON.stringify({ errors: [{ code: "NOT_FOUND", detail: url.pathname }] }));
      } catch (e) {
        problems.push(`${req.method} ${url.pathname}: ${e.message}`);
        res.writeHead(500);
        res.end();
      }
    });
  });
  return { server, s, log, problems };
}

async function setup(options) {
  const fake = fakeApple(options);
  await new Promise((r) => fake.server.listen(0, "127.0.0.1", r));
  const tmp = mkdtempSync(join(tmpdir(), "asc-"));
  fakePictures(tmp, "hookka-worker", appleSets);
  writeFileSync(join(tmp, "key.p8"), privateKey.export({ type: "pkcs8", format: "pem" }));
  const env = {
    ASC_BASE_URL: `http://127.0.0.1:${fake.server.address().port}`,
    ASC_KEY_FILE: join(tmp, "key.p8"), ASC_KEY_ID: "TESTKEY123", ASC_ISSUER_ID: "00000000-0000-0000-0000-000000000000",
    REVIEW_FIRST_NAME: "Test", REVIEW_LAST_NAME: "Person", REVIEW_PHONE: "+60000000000",
  };
  const run = async (...extra) => {
    const out = [];
    const code = await main(["hookka-worker", "--pictures", tmp, ...extra], env, (l) => out.push(l));
    return { code, out: out.join("\n") };
  };
  const writes = () => fake.log.filter((r) => r.method !== "GET");
  const done = () => { fake.server.close(); fake.server.closeAllConnections(); rmSync(tmp, { recursive: true }); };
  return { ...fake, tmp, run, writes, done };
}

test("plan reads only; apply fills everything; a second apply changes nothing", async () => {
  const t = await setup();
  const plan = await t.run();
  assert.equal(plan.code, 0, plan.out);
  assert.equal(t.writes().length, 0);
  assert.match(plan.out, /would upload: iphone\/1\.png/);

  const first = await t.run("--apply");
  assert.equal(first.code, 0, first.out);
  assert.deepEqual(t.problems, []);
  const { s } = t;
  assert.equal(s.infoLocs[0].attributes.name, "Hookka Worker");
  assert.equal(s.versions[0].attributes.releaseType, "MANUAL");
  // The version record must match the build, so it is whatever the iPhone project says.
  const project = readFileSync(new URL("../apps/hookka-worker/ios/App/App.xcodeproj/project.pbxproj", import.meta.url), "utf8");
  assert.equal(s.versions[0].attributes.versionString, project.match(/MARKETING_VERSION = ([\d.]+);/)[1]);
  assert.equal(s.versionLocs[0].attributes.marketingUrl, undefined);
  assert.match(s.detail.attributes.notes, /sample QR: sample\.png/);
  assert.equal(s.rating.attributes.sharedLocation, true);
  assert.equal(s.rating.attributes.messagingAndChat, false);
  assert.deepEqual(s.territories.filter((x) => x.attributes.available).map((x) => x.relationships.territory.data.id), ["MYS"]);
  assert.equal(s.territories.length, 3);
  assert.equal(s.build.attributes.usesNonExemptEncryption, false);
  assert.equal(s.images.length, 25);
  assert.deepEqual(["PHONE_L", "PHONE_M", "PHONE_DUO", "PAD_13"].map((g) => s.placements.filter((p) => p.attributes.placementGroup === g).length), [5, 5, 10, 5]);
  assert.equal(s.categories.primaryCategory.id, "BUSINESS");

  // Nothing is submitted and no sign-in is sent.
  assert.ok(!t.log.some((r) => /reviewSubmission|VersionSubmission/i.test(r.path)));
  assert.ok(!t.log.some((r) => /demoAccount/.test(r.body)));

  const before = t.writes().length;
  const second = await t.run("--apply");
  assert.equal(second.code, 0, second.out);
  assert.equal(t.writes().length, before, t.writes().slice(before).map((r) => `${r.method} ${r.path}`).join("\n"));

  // A new picture replaces the old one in its place, and only that one is uploaded.
  writeFileSync(join(t.tmp, "hookka-worker", "iphone", "2.png"), fakePng(1206, 2622, 2, "new picture"));
  const third = await t.run("--apply");
  assert.equal(third.code, 0, third.out);
  assert.equal(s.images.length, 26);
  const names = s.placements.filter((p) => p.attributes.placementGroup === "PHONE_M").map((p) => s.images.find((i) => i.id === p.relationships.image.data.id).attributes.referenceName.split("#")[0]);
  assert.deepEqual(names, [1, 2, 3, 4, 5].map((i) => `hookka-worker/iphone/${i}.png`));
  t.done();
});

test("a display Apple's catalogue does not list is said plainly, the rest still goes", async () => {
  const t = await setup({ duo: false });
  const r = await t.run("--apply");
  assert.equal(r.code, 1);
  assert.match(r.out, /no screenshot place for iphone-duo-closed .*iphone-duo-open/);
  assert.equal(t.s.placements.length, 15);
  assert.ok(t.s.price && t.s.availability);
  t.done();
});

test("the token only goes to Apple or to this machine", async () => {
  const t = await setup();
  const out = [];
  await assert.rejects(
    main(["hookka-worker"], { ASC_BASE_URL: "http://example.test", ASC_KEY_FILE: join(t.tmp, "key.p8"), ASC_KEY_ID: "K", ASC_ISSUER_ID: "I" }, (l) => out.push(l)),
    /only be a local test server/,
  );
  t.done();
});
