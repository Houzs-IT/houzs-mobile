import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../shared/geolocation-shim.js", import.meta.url), "utf8");
function load({ platform = "ios", permission = "granted", asked = "granted", position, watch, shell } = {}) {
  const calls = [];
  const Geolocation = {
    checkPermissions: async () => (calls.push("check"), { location: permission }),
    requestPermissions: async () => (calls.push("request"), { location: asked }),
    getCurrentPosition: () => (calls.push("get"), position()),
    watchPosition: async (_o, cb) => (calls.push("watch"), watch(cb), "native-1"),
    clearWatch: async ({ id }) => void calls.push(`clear ${id}`),
  };
  const web = () => calls.push("web");
  const navigator = { geolocation: { getCurrentPosition: web, watchPosition: web, clearWatch: web } };
  const window = { __shell: shell, Capacitor: { getPlatform: () => platform, Plugins: { Geolocation } } };
  vm.runInNewContext(source, { window, navigator, setTimeout, isFinite, Promise, Object, String });
  return { geo: navigator.geolocation, calls };
}
const once = (geo, o) => new Promise((ok, fail) => geo.getCurrentPosition(ok, fail, o));
const here = { coords: { latitude: 3, longitude: 101 } };

test("a granted permission is not asked for again", async () => {
  const { geo, calls } = load({ position: async () => here });
  assert.equal(await once(geo), here);
  assert.deepEqual(calls, ["check", "get"]);
});
test("asks once when the phone has never been asked", async () => {
  const { geo, calls } = load({ permission: "prompt", position: async () => here });
  await once(geo);
  assert.deepEqual(calls, ["check", "request", "get"]);
});
test("a refusal is PERMISSION_DENIED", async () => {
  const { geo } = load({ permission: "denied", position: async () => here });
  await assert.rejects(once(geo), (e) => e.code === 1 && e.code === e.PERMISSION_DENIED);
});
test("no signal ends in TIMEOUT instead of waiting forever", async () => {
  const { geo } = load({ position: () => new Promise(() => {}) });
  await assert.rejects(once(geo, { timeout: 20 }), (e) => e.code === 3 && e.code === e.TIMEOUT);
});
test("a cleared watch stops reporting and stops the native watch", async () => {
  let push;
  const { geo, calls } = load({ watch: (cb) => { push = cb; } });
  const seen = [];
  const id = geo.watchPosition((p) => seen.push(p));
  await new Promise((r) => setTimeout(r, 5));
  push(here);
  geo.clearWatch(id);
  push(here);
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(seen.length, 1);
  assert.ok(calls.includes("clear native-1"));
});
test("Android keeps the browser's own location", () => {
  const { geo, calls } = load({ platform: "android" });
  geo.getCurrentPosition(() => {});
  assert.deepEqual(calls, ["web"]);
});
test("the shell hears of every position, to point out an approximate one", async () => {
  let told = 0;
  const { geo } = load({ position: async () => here, shell: { located: () => told++ } });
  await once(geo);
  assert.equal(told, 1);
});
