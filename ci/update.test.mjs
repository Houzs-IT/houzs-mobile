import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../shared/shell.js", import.meta.url), "utf8");
const own = { app: "hookka-worker", package: "com.hookka.worker", host: "erp.hookka.com" };
const PLAY = "https://play.google.com/store/apps/details?id=com.hookka.worker";

class Node {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.attrs = {}; this.style = {}; this.listeners = {}; this.textContent = ""; this.inert = false; }
  appendChild(n) { n.parentNode = this; this.children.push(n); return n; }
  remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((c) => c !== this); this.parentNode = null; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  attachShadow() { return (this.shadow = new Node("#shadow")); }
  all() { return [this, ...this.children.flatMap((c) => c.all())]; }
}

async function load({ file, current = "1.2.0", platform = "android", stored = {}, url = "https://erp.hookka.com/worker", plugin } = {}) {
  const page = new Node("html");
  const body = page.appendChild(new Node("body"));
  const text = typeof file === "object" ? JSON.stringify(file) : file;
  const Shell = { update: plugin || (async () => ({ current, ...(text === undefined ? {} : { file: text }) })) };
  const window = { matchMedia: () => ({}), addEventListener() {}, open() {}, Capacitor: { Plugins: { Shell }, getPlatform: () => platform } };
  window.top = window;
  vm.runInNewContext(source.replace("var UPDATE = null;", `var UPDATE = ${JSON.stringify(own)};`), {
    window, location: new URL(url), navigator: {},
    document: { documentElement: page, createElement: (t) => new Node(t), addEventListener() {} },
    localStorage: { getItem: (k) => stored[k] ?? null, setItem: (k, v) => void (stored[k] = v) },
    URL: { createObjectURL() {}, revokeObjectURL() {} }, HTMLAnchorElement: { prototype: {} },
    setTimeout, Promise, Object, Array, Number, String, JSON,
  });
  await new Promise((r) => setTimeout(r, 10));
  const bar = page.children.find((c) => c.tagName === "SHELL-UPDATE");
  const find = (tag) => bar.shadow.all().find((n) => n.tagName === tag);
  return { page, body, bar, find, stored };
}
const says = (android, ios) => ({ "hookka-worker": { android: { version: android }, ios } });

test("a newer version shows a bar with the store's link, and blocks nothing", async () => {
  const s = await load({ file: says("1.3.0") });
  assert.ok(s.bar);
  assert.equal(s.find("A").attrs.href, PLAY);
  assert.equal(s.body.inert, false);
  assert.match(s.bar.style.cssText, /top:8px/);
  assert.doesNotMatch(s.bar.style.cssText, /inset/);
});

test("closed stays closed for that version, and comes back for a later one", async () => {
  const s = await load({ file: says("1.3.0") });
  s.find("BUTTON").listeners.click();
  assert.equal(s.page.children.length, 1);
  assert.equal((await load({ file: says("1.3.0"), stored: s.stored })).bar, undefined);
  assert.ok((await load({ file: says("1.4.0"), stored: s.stored })).bar);
});

test("versions are compared as numbers", async () => {
  assert.ok((await load({ file: says("1.10.0"), current: "1.9.0" })).bar);
  assert.ok((await load({ file: says("1.2.1") })).bar);
  for (const v of ["1.2.0", "1.2", "1.1.9", "0.9"]) assert.equal((await load({ file: says(v) })).bar, undefined, v);
});

test("a missing, malformed or unreachable file does nothing", async () => {
  for (const file of [undefined, "", "not json", "<!doctype html>", "null", "[]", "{}", { "hookka-worker": null }, { "hookka-worker": {} },
    { "hookka-erp": { android: { version: "9" } } }, says(9), says("9.9.9-beta"), says("<b>9</b>"), says("1".repeat(40))]) {
    assert.equal((await load({ file })).bar, undefined, JSON.stringify(file));
  }
  for (const plugin of [async () => { throw new Error("offline"); }, () => new Promise(() => {}), () => { throw new Error("no such method"); }]) {
    assert.equal((await load({ plugin })).bar, undefined);
  }
});

test("on an iPhone the link has to be Apple's", async () => {
  const good = "https://apps.apple.com/app/id0000000000";
  const at = (url) => load({ platform: "ios", file: says("1.0.0", { version: "1.3.0", url }) });
  assert.equal((await at(good)).find("A").attrs.href, good);
  for (const url of [undefined, "", PLAY, "https://apps.apple.com.evil.example/x", "http://apps.apple.com/app/id1", "javascript:alert(1)", 5]) {
    assert.equal((await at(url)).bar, undefined, String(url));
  }
});

test("only on the app's own https pages", async () => {
  assert.equal((await load({ file: says("1.3.0"), url: "https://example.com/" })).bar, undefined);
  assert.equal((await load({ file: says("1.3.0"), url: "http://erp.hookka.com/worker" })).bar, undefined);
});

test("every app's copy knows which app it is", () => {
  for (const app of ["hookka-worker", "hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects"]) {
    const config = JSON.parse(readFileSync(new URL(`../apps/${app}/capacitor.config.json`, import.meta.url)));
    const copy = readFileSync(new URL(`../apps/${app}/www/shell.js`, import.meta.url), "utf8");
    const value = { app, package: config.appId, host: new URL(config.server.url).hostname };
    assert.ok(copy.includes(`var UPDATE = ${JSON.stringify(value)};`), app);
  }
});
