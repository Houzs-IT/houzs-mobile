import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CALLERS, handle } from "../src/relay.js";
import { LANGS, TYPES } from "../src/types.js";
import { apnsError, fakeCounters, fakeProviders, fcmError, makeKeys } from "./fakes.mjs";

const keys = makeKeys();
const HOOKKA = "hookka-".padEnd(40, "h");
const HRMS = "hrms-".padEnd(40, "r");
const ANDROID = "fcm-token-AAAAAAAAAAAAAAAAAAAA";
const IOS = "ab12".repeat(16);
const NOW = Date.UTC(2030, 0, 1, 4);

const makeEnv = (extra = {}) => ({
  ...keys.env,
  CALLER_KEY_HOOKKA: HOOKKA,
  CALLER_KEY_HRMS: HRMS,
  DAILY_COUNTER: fakeCounters(),
  ...extra,
});

const android = (token = ANDROID, lang) => ({ token, platform: "android", lang });
const ios = (token = IOS, lang) => ({ token, platform: "ios", lang });
const alert = (extra = {}) => ({ app: "com.hookka.worker", type: "leave_answer", messages: [android()], ...extra });

async function call(env, providers, body, { key = HOOKKA, path = "/send", now = NOW } = {}) {
  const request = new Request(`https://relay.example${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: key ? { authorization: `Bearer ${key}` } : {},
    body: typeof body === "string" || body === undefined ? body : JSON.stringify(body),
  });
  const res = await handle(request, env, providers.fetcher, now);
  return { status: res.status, body: await res.json() };
}

const statuses = (res) => res.body.results.map((r) => (r.reason ? `${r.status}:${r.reason}` : r.status));
const nothingLeft = (providers) => assert.equal(providers.seen.fcm.length + providers.seen.apns.length + providers.seen.tokenMints, 0);

test("sends to Google and Apple with the fixed words in the phone's language", async () => {
  const providers = fakeProviders(keys);
  const res = await call(makeEnv(), providers, alert({ ref: "notice-7", collapse: "notice-7", messages: [android(ANDROID, "ms"), ios(IOS, "zh")] }));
  assert.equal(res.status, 200);
  assert.deepEqual(statuses(res), ["sent", "sent"]);
  assert.deepEqual(providers.seen.fcm[0], {
    token: ANDROID,
    notification: { body: TYPES.leave_answer.ms },
    data: { type: "leave_answer", ref: "notice-7" },
    android: { priority: "HIGH", restricted_package_name: "com.hookka.worker", notification: { tag: "notice-7" } },
  });
  const [apple] = providers.seen.apns;
  assert.equal(apple.headers["apns-topic"], "com.hookka.worker");
  assert.equal(apple.headers["apns-collapse-id"], "notice-7");
  assert.deepEqual(apple.body, { aps: { alert: { body: TYPES.leave_answer.zh }, sound: "default" }, type: "leave_answer", ref: "notice-7" });
});

test("a caller cannot send words of its own, and an unknown language reads in English", async () => {
  const providers = fakeProviders(keys);
  const env = makeEnv();
  await call(env, providers, alert({ body: "RM 5,000 for Ali", title: "x", messages: [{ ...android(ANDROID, "toString"), body: "x" }] }));
  assert.equal(providers.seen.fcm[0].notification.body, TYPES.leave_answer.en);
  assert.ok(!JSON.stringify(providers.seen.fcm).includes("Ali"));
  for (const bad of [{ type: "salary" }, { type: "toString" }, { ref: "Ali bin Ahmad" }, { collapse: "a".repeat(65) }]) {
    assert.equal((await call(env, providers, alert(bad))).status, 400);
  }
  assert.equal(providers.seen.fcm.length, 1);
});

test("every type has a sentence in every language, with no placeholder to fill", () => {
  for (const [type, words] of Object.entries(TYPES)) {
    for (const lang of LANGS) {
      assert.ok(words[lang]?.length > 0, `${type}.${lang}`);
      assert.doesNotMatch(words[lang], /[{}$%]/, `${type}.${lang}`);
    }
  }
});

test("a key reaches only its own system's apps", async () => {
  const providers = fakeProviders(keys);
  const env = makeEnv();
  assert.equal((await call(env, providers, alert({ app: "com.houzscentury.hr" }))).status, 403);
  assert.equal((await call(env, providers, alert(), { key: HRMS })).status, 403);
  assert.equal((await call(env, providers, alert(), { key: "wrong".repeat(8) })).status, 401);
  assert.equal((await call(env, providers, alert(), { key: null })).status, 401);
  assert.equal((await call(env, providers, undefined, { key: null, path: "/status" })).status, 401);
  nothingLeft(providers);
});

test("the apps the relay serves are the ones the repository builds, but for Houzs Venture, whose system sends no phone alerts", () => {
  const built = readFileSync(new URL("../../apps.tsv", import.meta.url), "utf8").trim().split("\n").map((l) => l.split("\t")[1]).filter((id) => id !== "com.houzsventure.portal");
  assert.deepEqual(Object.values(CALLERS).flatMap((c) => c.apps).sort(), built.sort());
});

test("with no caller keys the relay is off; a short or doubled key counts as not set", async () => {
  const providers = fakeProviders(keys);
  const bare = await call({}, providers, alert());
  assert.deepEqual([bare.status, bare.body.error], [503, "not_configured"]);
  assert.equal((await call(makeEnv({ CALLER_KEY_HOOKKA: "short", CALLER_KEY_HRMS: "" }), providers, alert(), { key: "short" })).status, 503);
  const doubled = makeEnv({ CALLER_KEY_HRMS: HOOKKA });
  assert.equal((await call(doubled, providers, alert({ app: "com.hookka.worker" }))).status, 503);
  nothingLeft(providers);
});

test("a missing or unreadable provider key answers not_configured, and uses no allowance", async () => {
  const providers = fakeProviders(keys);
  const env = makeEnv({ FCM_SERVICE_ACCOUNT: undefined });
  const res = await call(env, providers, alert({ messages: [android(), ios()] }));
  assert.deepEqual(statuses(res), ["not_configured", "sent"]);
  assert.deepEqual((await call(env, providers, undefined, { path: "/status" })).body, {
    ready: { android: false, ios: true },
    apps: ["com.hookka.worker", "com.hookka.erp"],
    daily: { used: 1, limit: 5000 },
  });
  const garbage = makeEnv({ APNS_PRIVATE_KEY: "not a key", FCM_SERVICE_ACCOUNT: "{" });
  assert.deepEqual(statuses(await call(garbage, providers, alert({ messages: [android(), ios()] }))), ["not_configured", "not_configured"]);
  assert.deepEqual((await call(garbage, providers, undefined, { path: "/status" })).body.ready, { android: false, ios: false });
});

test("without the counter nothing is sent and nothing is ready", async () => {
  const providers = fakeProviders(keys);
  const env = makeEnv({ DAILY_COUNTER: undefined });
  assert.deepEqual(statuses(await call(env, providers, alert())), ["not_configured"]);
  assert.deepEqual((await call(env, providers, undefined, { path: "/status" })).body.ready, { android: false, ios: false });
  const broken = makeEnv({ DAILY_COUNTER: { idFromName: () => 1, get: () => ({ fetch: async () => new Response("", { status: 500 }) }) } });
  assert.deepEqual(statuses(await call(broken, providers, alert())), ["failed:temporary"]);
  nothingLeft(providers);
});

test("dead means only that Google or Apple said the phone is gone", async () => {
  const google = {
    gone: fcmError(404, "UNREGISTERED"),
    sender: fcmError(403, "SENDER_ID_MISMATCH"),
    argument: fcmError(400, "INVALID_ARGUMENT"),
    project: fcmError(404),
    denied: fcmError(403),
    busy: fcmError(429, "QUOTA_EXCEEDED"),
    down: fcmError(503, "UNAVAILABLE"),
  };
  const apple = {
    "410": apnsError(410, "Unregistered"),
    bad: apnsError(400, "BadDeviceToken"),
    topic: apnsError(400, "DeviceTokenNotForTopic"),
    auth: apnsError(403, "InvalidProviderToken"),
    busy: apnsError(429, "TooManyRequests"),
    down: apnsError(500, "InternalServerError"),
  };
  const appleTokens = Object.keys(apple).map((_, i) => String(i).repeat(64));
  const providers = fakeProviders(keys, {
    fcm: (token) => google[token.split("-")[0]],
    apns: (token) => Object.values(apple)[appleTokens.indexOf(token)],
  });
  const messages = [...Object.keys(google).map((name) => android(`${name}-`.padEnd(30, "x"))), ...appleTokens.map((t) => ios(t))];
  assert.deepEqual(statuses(await call(makeEnv(), providers, alert({ messages }))), [
    "dead",
    "failed:token_rejected",
    "failed:token_rejected",
    "failed:setup",
    "failed:setup",
    "failed:temporary",
    "failed:temporary",
    "dead",
    "failed:token_rejected",
    "failed:token_rejected",
    "failed:setup",
    "failed:temporary",
    "failed:temporary",
  ]);
});

test("a refused Google sign-in and a dropped connection are failures, never dead", async () => {
  const fresh = makeKeys();
  const env = makeEnv(fresh.env);
  const refused = fakeProviders(fresh, { oauth: () => new Response("", { status: 401 }) });
  assert.deepEqual(statuses(await call(env, refused, alert())), ["failed:setup"]);
  const dropped = fakeProviders(fresh, {
    fcm: () => {
      throw new Error("connection lost");
    },
  });
  assert.deepEqual(statuses(await call(env, dropped, alert())), ["failed:temporary"], "a refused sign-in is not remembered");
});

test("a token that could change the request to Apple is not sent anywhere", async () => {
  const providers = fakeProviders(keys);
  const res = await call(makeEnv(), providers, alert({ messages: [ios("../../3/device/x?y=".padEnd(64, "a")), android("short")] }));
  assert.deepEqual(statuses(res), ["failed:token_rejected", "failed:token_rejected"]);
  nothingLeft(providers);
});

test("a batch of 100 goes six at a time with one sign-in; 101 is refused", async () => {
  const fresh = makeKeys();
  const providers = fakeProviders(fresh);
  const env = makeEnv(fresh.env);
  const messages = Array.from({ length: 100 }, (_, i) => android(`token-${i}-`.padEnd(30, "x")));
  const res = await call(env, providers, alert({ messages }));
  assert.equal(res.body.results.length, 100);
  assert.ok(statuses(res).every((s) => s === "sent"));
  assert.equal(providers.seen.mostOpen, 6);
  assert.equal(providers.seen.tokenMints, 1);
  for (const bad of [[], [...messages, android()], [{ token: ANDROID, platform: "web" }], [{ platform: "ios" }], "x"]) {
    assert.equal((await call(env, providers, alert({ messages: bad }))).status, 400);
  }
  assert.equal((await call(env, providers, "{")).status, 400);
  assert.equal((await call(env, providers, "null")).status, 403);
  assert.equal((await call(env, providers, "x".repeat(700_000))).status, 413);
  assert.equal(providers.seen.fcm.length, 100);
});

test("each system has its own daily ceiling, which starts again at midnight in Malaysia", async () => {
  const providers = fakeProviders(keys);
  const env = makeEnv({ DAILY_LIMIT: "3" });
  const two = alert({ messages: [android(), android()] });
  assert.deepEqual(statuses(await call(env, providers, two)), ["sent", "sent"]);
  assert.deepEqual(statuses(await call(env, providers, two)), ["sent", "failed:daily_limit"]);
  assert.deepEqual(statuses(await call(env, providers, two)), ["failed:daily_limit", "failed:daily_limit"]);
  assert.equal(providers.seen.fcm.length, 3);
  assert.deepEqual(statuses(await call(env, providers, alert({ app: "com.houzscentury.hr" }), { key: HRMS })), ["sent"]);
  const midnight = Date.UTC(2030, 0, 1, 16);
  assert.deepEqual(statuses(await call(env, providers, two, { now: midnight - 1 })), ["failed:daily_limit", "failed:daily_limit"]);
  assert.deepEqual(statuses(await call(env, providers, two, { now: midnight })), ["sent", "sent"]);
  assert.deepEqual(statuses(await call(makeEnv({ DAILY_LIMIT: "0" }), providers, alert())), ["failed:daily_limit"]);
  assert.equal((await call(makeEnv({ DAILY_LIMIT: "lots" }), providers, undefined, { path: "/status" })).body.daily.limit, 5000);
});

test("logs, answers and stored data hold no token, key or ref", async (t) => {
  const lines = [];
  for (const method of ["log", "info", "warn", "error", "debug"]) t.mock.method(console, method, (...args) => lines.push(args.join(" ")));
  const env = makeEnv();
  const leaky = fakeProviders(keys, {
    fcm: () => {
      throw new Error(`failed for ${ANDROID}`);
    },
    apns: () => apnsError(400, `bad ${IOS}`),
  });
  const res = await call(env, leaky, alert({ ref: "ref-secret-1", messages: [android(), ios()] }));
  const broken = {
    get CALLER_KEY_HOOKKA() {
      throw new Error(HOOKKA);
    },
  };
  const crashed = await call(broken, leaky, alert());
  assert.equal(crashed.status, 500);
  const everything = [...lines, JSON.stringify(res.body), JSON.stringify(crashed.body), JSON.stringify(env.DAILY_COUNTER.stored())].join("\n");
  assert.ok(lines.length >= 2);
  for (const secret of [ANDROID, IOS, HOOKKA, "ref-secret-1", "PRIVATE KEY"]) assert.ok(!everything.includes(secret), secret);
  assert.deepEqual(env.DAILY_COUNTER.stored(), [{ count: { day: "2030-01-01", used: 2 } }]);
});

test("any other address or method is not found", async () => {
  const providers = fakeProviders(keys);
  assert.equal((await call(makeEnv(), providers, undefined, { path: "/" })).status, 404);
  assert.equal((await call(makeEnv(), providers, undefined, { path: "/send" })).status, 404);
  assert.equal((await call(makeEnv(), providers, alert(), { path: "/status" })).status, 404);
});

test("every call out has a time limit, and the one holding a phone's token follows no redirect", async () => {
  const fresh = makeKeys();
  const providers = fakeProviders(fresh);
  await call(makeEnv(fresh.env), providers, alert({ messages: [android(), ios()] }));
  assert.equal(providers.seen.calls.length, 3);
  for (const { init } of providers.seen.calls) assert.ok(init.signal instanceof AbortSignal);
  assert.equal(providers.seen.calls.find((c) => c.url.includes("apple")).init.redirect, "manual");
});

test("a provider that never answers is cut off and reported as failed", { timeout: 9000 }, async (t) => {
  const hang = (url, init) => new Promise((_, reject) => init.signal?.addEventListener("abort", () => reject(init.signal.reason)));
  // AbortSignal.timeout does not keep Node running by itself.
  const keep = setInterval(() => {}, 1000);
  t.after(() => clearInterval(keep));
  assert.deepEqual(statuses(await call(makeEnv(), { fetcher: hang }, alert({ messages: [ios()] }))), ["failed:temporary"]);
});

test("a sign-in Google or Apple stops accepting is made again, and an Apple one is reused until then", async () => {
  const fresh = makeKeys();
  const env = makeEnv(fresh.env);
  let fcmAnswer = () => fcmError(401);
  let apnsAnswer = () => undefined;
  const providers = fakeProviders(fresh, { fcm: () => fcmAnswer(), apns: () => apnsAnswer() });
  assert.deepEqual(statuses(await call(env, providers, alert())), ["failed:setup"]);
  fcmAnswer = () => undefined;
  assert.deepEqual(statuses(await call(env, providers, alert())), ["sent"]);
  assert.equal(providers.seen.tokenMints, 2);

  const send = (now) => call(env, providers, alert({ messages: [ios()] }), { now });
  const jwts = () => providers.seen.apns.map((a) => a.headers.authorization);
  await send(NOW);
  await send(NOW + 20 * 60 * 1000);
  assert.equal(jwts()[0], jwts()[1]);
  await send(NOW + 46 * 60 * 1000);
  assert.notEqual(jwts()[1], jwts()[2]);
  apnsAnswer = () => apnsError(403, "ExpiredProviderToken");
  assert.deepEqual(statuses(await send(NOW + 47 * 60 * 1000)), ["failed:temporary"]);
  apnsAnswer = () => undefined;
  await send(NOW + 48 * 60 * 1000);
  assert.notEqual(jwts()[3], jwts()[4]);
});

test("answers are not to be kept, and the settings keep addresses out of traces and previews", async () => {
  const res = await handle(new Request("https://relay.example/nothing"), makeEnv(), null, NOW);
  assert.equal(res.headers.get("cache-control"), "no-store");
  const config = JSON.parse(readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8").replace(/^\s*\/\/.*$/gm, ""));
  assert.equal(config.preview_urls, false);
  assert.equal(config.observability.traces.enabled, false);
});

test("a clock reminder expires after an hour; an answer does not", async () => {
  const providers = fakeProviders(keys);
  const env = makeEnv();
  await call(env, providers, alert({ type: "clock_in", messages: [android(), ios()] }));
  await call(env, providers, alert({ messages: [android(), ios()] }));
  assert.deepEqual(providers.seen.fcm.map((m) => m.android.ttl), ["3600s", undefined]);
  assert.deepEqual(providers.seen.apns.map((m) => m.headers["apns-expiration"]), [String(NOW / 1000 + 3600), undefined]);
});

test("a sign-in left hanging by one request does not block the next", async () => {
  const fresh = makeKeys();
  const env = makeEnv(fresh.env);
  const stuck = fakeProviders(fresh, { oauth: () => new Promise(() => {}) });
  void call(env, stuck, alert());
  while (stuck.seen.tokenMints === 0) await new Promise((done) => setImmediate(done));
  const waited = new Promise((done) => setTimeout(() => done("stuck"), 1000));
  const next = call(env, fakeProviders(fresh), alert()).then((res) => statuses(res)[0]);
  assert.equal(await Promise.race([next, waited]), "sent");
});

test("a refused sign-in is tried once for the whole batch", async () => {
  const fresh = makeKeys();
  const providers = fakeProviders(fresh, { oauth: () => new Response("", { status: 400 }) });
  const res = await call(makeEnv(fresh.env), providers, alert({ messages: Array.from({ length: 20 }, () => android()) }));
  assert.ok(statuses(res).every((s) => s === "failed:setup"));
  assert.equal(providers.seen.tokenMints, 1);
});
