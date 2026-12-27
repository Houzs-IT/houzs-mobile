import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { consentFor, VERSION } from "../shared/consent.mjs";

const source = readFileSync(new URL("../shared/shell.js", import.meta.url), "utf8");
const apps = ["hookka-worker", "hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects"];
const server = (app) => JSON.parse(readFileSync(new URL(`../apps/${app}/capacitor.config.json`, import.meta.url))).server.url;

// Just enough of a page for the notice.
class Node {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.attrs = {}; this.style = {}; this.listeners = {}; this.textContent = ""; this.inert = false; }
  appendChild(n) { n.remove(); n.parentNode = this; this.children.push(n); return n; }
  remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((c) => c !== this); this.parentNode = null; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  attachShadow() { return (this.shadow = new Node("#shadow")); }
  focus() { this.focused = true; }
  all() { return [this, ...this.children.flatMap((c) => c.all())]; }
}

function load({ app = "hookka-worker", url = server(app), stored = {}, phone = 0, approximate = [], inject = true, geo } = {}) {
  const page = new Node("html");
  const head = page.appendChild(new Node("head"));
  const body = page.appendChild(new Node("body"));
  const calls = [], alerts = [], observers = [];
  const Shell = {
    consent: async (a) => (calls.push(a.version ? `store ${a.version}` : "ask"), { version: a.version || phone }),
    approximateLocation: async () => (calls.push("accuracy"), { tell: approximate.shift() || false }),
  };
  const document = { documentElement: page, activeElement: body, createElement: (t) => new Node(t), addEventListener() {} };
  const window = { matchMedia: () => ({}), addEventListener() {}, open() {}, Capacitor: { Plugins: { Shell } } };
  window.top = window;
  const localStorage = { getItem: (k) => stored[k] ?? null, setItem: (k, v) => void (stored[k] = v) };
  class MutationObserver {
    constructor(fn) { this.fn = fn; }
    observe() { observers.push(this); }
    disconnect() { observers.splice(observers.indexOf(this), 1); }
  }
  const at = new URL(url);
  const code = inject ? source.replace("var APP = null;", () => `var APP = ${JSON.stringify(consentFor(app, server(app)))};`) : source;
  vm.runInNewContext(code, {
    window, document, localStorage, MutationObserver, location: at, navigator: { geolocation: geo },
    URL: { createObjectURL() {}, revokeObjectURL() {} }, HTMLAnchorElement: { prototype: {} },
    alert: (m) => alerts.push(m), setTimeout, Promise, Object, Array, Number, String,
  });
  const card = () => page.children.find((c) => c.tagName === "SHELL-CONSENT");
  const find = (tag) => card().shadow.all().find((n) => n.tagName === tag);
  const text = () => card().shadow.all().filter((n) => n.tagName !== "STYLE").map((n) => n.textContent).join(" ");
  const later = () => observers.forEach((o) => o.fn());
  return { page, head, body, card, find, text, later, calls, alerts, stored, window };
}
const tick = () => new Promise((r) => setTimeout(r, 10));

test("the notice is over the page, which cannot be used until it is agreed to", async () => {
  const s = load();
  await tick();
  assert.ok(s.card());
  assert.equal(s.body.inert, true);
  assert.equal(s.head.inert, false);
  assert.equal(s.find("H1").focused, true);
  const dialog = s.card().shadow.all().find((n) => n.attrs.role === "dialog");
  assert.equal(dialog.attrs["aria-modal"], "true");
  s.find("BUTTON").listeners.click();
  await tick();
  assert.equal(s.card(), undefined);
  assert.equal(s.body.inert, false);
  assert.equal(s.stored.shellConsent, String(VERSION));
  assert.deepEqual(s.calls, ["ask", `store ${VERSION}`]);
});

test("each app says what it uses, in three languages, with its own privacy page", () => {
  for (const app of apps) {
    const s = load({ app });
    const all = s.text();
    for (const words of ["company staff", "kakitangan syarikat", "公司员工", "Anthropic", "I agree / Saya setuju / 同意"]) assert.ok(all.includes(words), `${app}: ${words}`);
    assert.equal(s.find("A").attrs.href, `https://houzs-it.github.io/houzs-mobile/privacy/${app}.html`);
    assert.equal(/location/.test(all), !["hookka-erp", "connects"].includes(app), `${app} location`);
    assert.equal(/microphone/.test(all), !["hookka-worker", "houzs-hr"].includes(app), `${app} microphone`);
    assert.ok(/camera/.test(all), `${app} camera`);
  }
  // As their privacy pages say: little AI in these two.
  for (const app of ["houzs-hr", "hookka-worker"]) assert.ok(!load({ app }).text().includes("Some documents, messages and questions"), app);
});

test("agreed once, never again, unless the text has a new version", () => {
  assert.equal(load({ stored: { shellConsent: String(VERSION) } }).card(), undefined);
  assert.ok(load({ stored: { shellConsent: String(VERSION - 1) } }).card());
});

test("a site that clears its storage does not bring it back: the phone remembers", async () => {
  const s = load({ phone: VERSION });
  await tick();
  assert.equal(s.card(), undefined);
  assert.equal(s.body.inert, false);
  assert.equal(s.stored.shellConsent, String(VERSION));
});

test("a page that swaps its body stays blocked", () => {
  const s = load();
  s.body.remove();
  s.card().remove();
  const next = s.page.appendChild(new Node("body"));
  s.later();
  assert.ok(s.card());
  assert.equal(next.inert, true);
});

test("only on the app's own https pages", () => {
  assert.equal(load({ url: "https://example.com/" }).card(), undefined);
  assert.equal(load({ url: server("hookka-worker").replace("https:", "http:") }).card(), undefined);
  assert.equal(load({ url: "capacitor://localhost/index.html" }).card(), undefined);
  assert.equal(load({ inject: false }).card(), undefined);
});

test("every copy in the apps carries that app's notice", () => {
  for (const app of apps) {
    const copy = readFileSync(new URL(`../apps/${app}/www/shell.js`, import.meta.url), "utf8");
    assert.ok(copy.includes(`var APP = ${JSON.stringify(consentFor(app, server(app)))};`), app);
  }
});

const here = { coords: {} };
const geolocation = (answer) => ({ getCurrentPosition: (ok, fail) => answer(ok, fail), watchPosition: (ok) => (ok(here), ok(here), 7) });

test("an approximate location is pointed out once, in three languages, and the page still gets it", async () => {
  const geo = geolocation((ok) => ok(here));
  const s = load({ geo, approximate: [true] });
  const got = [];
  geo.getCurrentPosition((p) => got.push(p));
  await tick();
  geo.getCurrentPosition((p) => got.push(p));
  await tick();
  assert.equal(got.length, 2);
  assert.equal(s.alerts.length, 1);
  for (const words of ["precise location", "lokasi tepat", "精确位置"]) assert.ok(s.alerts[0].includes(words), words);
});

test("a precise location says nothing", async () => {
  const geo = geolocation((ok) => ok(here));
  const s = load({ geo });
  geo.getCurrentPosition(() => {});
  await tick();
  assert.deepEqual(s.alerts, []);
});

test("a watch asks once however often it reports", async () => {
  const geo = geolocation(() => {});
  const s = load({ geo });
  assert.equal(geo.watchPosition(() => {}), 7);
  await tick();
  assert.equal(s.calls.filter((c) => c === "accuracy").length, 1);
});

test("a location failure still reaches the page", async () => {
  const geo = geolocation((_ok, fail) => fail({ code: 3 }));
  load({ geo });
  await assert.rejects(new Promise((ok, fail) => geo.getCurrentPosition(ok, fail)), (e) => e.code === 3);
});

test("the back button has nothing to close on a plain page", () => {
  assert.equal(load().window.__shell.back(), false);
});
