import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { cssColors } from "../shared/brand.mjs";
import { consentFor, VERSION } from "../shared/consent.mjs";

const source = readFileSync(new URL("../shared/shell.js", import.meta.url), "utf8");
const apps = ["hookka-worker", "hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects"];
const server = (app) => JSON.parse(readFileSync(new URL(`../apps/${app}/capacitor.config.json`, import.meta.url))).server.url;

// Just enough of a page for the notice.
class Node {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.attrs = {}; this.style = {}; this.listeners = {}; this.textContent = ""; this.inert = false; }
  get firstChild() { return this.children[0]; }
  removeChild(n) { n.remove(); }
  appendChild(n) { n.remove(); n.parentNode = this; this.children.push(n); return n; }
  remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter((c) => c !== this); this.parentNode = null; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  attachShadow() { return (this.shadow = new Node("#shadow")); }
  focus() { this.focused = true; }
  all() { return [this, ...this.children.flatMap((c) => c.all())]; }
}

function load({ app = "hookka-worker", url = server(app), stored = {}, phone = 0, approximate = [], inject = true, geo, platform = "android", settings = true } = {}) {
  const page = new Node("html");
  const head = page.appendChild(new Node("head"));
  const body = page.appendChild(new Node("body"));
  const calls = [], alerts = [], observers = [];
  const Shell = {
    consent: async (a) => (calls.push(a.version ? `store ${a.version}` : "ask"), { version: a.version || phone }),
    approximateLocation: async () => (calls.push("accuracy"), { tell: approximate.shift() || false }),
    openSettings: async () => { calls.push("settings"); if (!settings) throw new Error("none"); },
  };
  const document = { documentElement: page, activeElement: body, createElement: (t) => new Node(t), createElementNS: (_, t) => new Node(t), addEventListener() {}, body };
  const window = { matchMedia: () => ({}), addEventListener() {}, open() {}, Capacitor: { getPlatform: () => platform, Plugins: { Shell } } };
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
  const press = (words) => card().shadow.all().find((n) => n.tagName === "BUTTON" && n.textContent === words).listeners.click();
  const sheet = () => page.children.find((c) => c.tagName === "SHELL-LOCATION");
  const text = () => card().shadow.all().filter((n) => n.tagName !== "STYLE").map((n) => n.textContent).join(" ");
  const later = () => observers.forEach((o) => o.fn());
  return { page, head, body, card, find, press, sheet, text, later, calls, alerts, stored, window };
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
  s.press("I agree");
  await tick();
  assert.equal(s.card(), undefined);
  assert.equal(s.body.inert, false);
  assert.equal(s.stored.shellConsent, String(VERSION));
  assert.deepEqual(s.calls, ["ask", `store ${VERSION}`]);
});

const LANGUAGES = { English: "en", Melayu: "ms", "中文": "zh-Hans" };
const noMicrophone = ["hookka-worker"], noLocation = ["hookka-erp", "connects"];

test("the notice opens in English, in one language at a time, and the button follows", () => {
  const s = load();
  assert.ok(s.text().includes("This app is for company staff. Here is what it uses."));
  assert.ok(!/kakitangan|公司/.test(s.text()));
  s.press("Melayu");
  assert.ok(s.text().includes("Aplikasi ini untuk kakitangan syarikat."));
  assert.ok(!s.text().includes("company staff"));
  s.press("Saya setuju");
  assert.equal(s.card(), undefined);
  const t = load();
  t.press("中文");
  const dialog = t.card().shadow.all().find((n) => n.attrs.role === "dialog");
  assert.equal(dialog.attrs.lang, "zh-Hans");
  t.press("同意");
  assert.equal(t.card(), undefined);
});

test("the short rows name everything the app uses, and only that, in each language", () => {
  const words = {
    camera: /camera|kamera|相机/i, microphone: /microphone|mikrofon|麦克风/i, location: /location|lokasi|位置/i,
    ai: /Anthropic in the United States|Anthropic di Amerika Syarikat|美国的 Anthropic/,
    pay: /pay|gaji|薪资|工资/i, bank: /bank|银行/i, papers: /\bIC or passport|IC atau pasport|身份证或护照/, medical: /medical|perubatan|cuti sakit|医疗|病假/i,
  };
  const uses = {
    "hookka-worker": ["camera", "location", "ai", "pay", "bank", "medical"],
    "hookka-erp": ["camera", "microphone", "ai", "pay", "bank", "papers"],
    "houzs-erp": ["camera", "microphone", "location", "ai", "pay", "bank", "papers", "medical"],
    "conts-erp": ["camera", "microphone", "location", "ai", "pay", "bank", "papers", "medical"],
    "houzs-hr": ["camera", "microphone", "location", "ai", "pay", "bank", "papers", "medical"],
    connects: ["camera", "microphone", "ai"],
  };
  for (const app of apps) {
    for (const [name, lang] of Object.entries(LANGUAGES)) {
      const s = load({ app });
      s.press(name);
      const rows = s.card().shadow.all().find((n) => n.attrs.class === "rows");
      assert.equal(rows.children.length, 5, `${app} ${lang}`);
      const said = rows.all().map((n) => n.textContent).join(" ");
      for (const what of uses[app]) assert.match(said, words[what], `${app} ${lang}: ${what}`);
      if (noMicrophone.includes(app)) assert.doesNotMatch(said, words.microphone, `${app} ${lang}`);
      if (noLocation.includes(app)) assert.doesNotMatch(said, words.location, `${app} ${lang}`);
      assert.ok(rows.all().filter((n) => n.tagName === "PATH").every((n) => n.attrs.d), `${app}: a picture in every row`);
    }
  }
});

test("Read everything opens the whole text in place, with not a word left out", () => {
  const more = { English: ["Read everything", "Show less"], Melayu: ["Baca semuanya", "Ringkaskan"], "中文": ["阅读全文", "收起"] };
  const plain = (t) => t.replace(/\s+/g, "");
  for (const app of apps) {
    for (const [name, lang] of Object.entries(LANGUAGES)) {
      const s = load({ app });
      s.press(name);
      s.press(more[name][0]);
      const part = consentFor(app, server(app)).parts.find((p) => p.lang === lang);
      for (const text of [part.staff, part.data, part.ai]) assert.ok(plain(s.text()).includes(plain(text)), `${app} ${lang}`);
      assert.equal(s.find("A").attrs.href, `https://houzs-it.github.io/houzs-mobile/privacy/${app}.html`);
      s.press(more[name][1]);
      assert.ok(s.card().shadow.all().some((n) => n.attrs.class === "rows"));
    }
  }
});

test("the full text of each app names its own facts", () => {
  for (const app of apps) {
    const all = consentFor(app, server(app)).parts.map((p) => `${p.staff} ${p.data} ${p.ai}`).join(" ");
    for (const words of ["company staff", "kakitangan syarikat", "公司员工", "Anthropic"]) assert.ok(all.includes(words), `${app}: ${words}`);
    assert.equal(/location/.test(all), !noLocation.includes(app), `${app} location`);
    assert.equal(/closed or in the background/.test(all), !noLocation.includes(app), `${app} background`);
    assert.equal(/microphone/.test(all), !noMicrophone.includes(app), `${app} microphone`);
    assert.equal(/every 25 seconds/.test(all), app === "houzs-erp", `${app} trip`);
    assert.ok(/camera/.test(all), `${app} camera`);
  }
  // As their privacy pages say: little AI in these two.
  for (const app of ["houzs-hr", "hookka-worker"]) assert.ok(!JSON.stringify(consentFor(app, server(app))).includes("Some documents, messages and questions"), app);
});

test("agreeing promises nothing about the phone's own permissions", () => {
  for (const app of apps) assert.doesNotMatch(JSON.stringify(consentFor(app, server(app))), /permission|turn(s|ed)? on|kebenaran|权限/i, app);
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
    assert.ok(copy.includes(`var COLORS = ${JSON.stringify({ light: cssColors(app, "light"), dark: cssColors(app, "dark") })};`), app);
    assert.match(copy, /var MARK = "data:image\/png;base64,[A-Za-z0-9+/=]{1000,}";/, app);
  }
});

const here = { coords: {} };
const geolocation = (answer) => ({ getCurrentPosition: (ok, fail) => answer(ok, fail), watchPosition: (ok) => (ok(here), ok(here), 7) });

const inSheet = (s, words) => s.sheet().shadow.all().find((n) => n.textContent === words);

test("an approximate location is pointed out once, on a sheet, and the page still gets it", async () => {
  const geo = geolocation((ok) => ok(here));
  const s = load({ geo, approximate: [true], stored: { shellConsent: String(VERSION) } });
  const got = [];
  geo.getCurrentPosition((p) => got.push(p));
  await tick();
  assert.equal(got.length, 1);
  assert.deepEqual(s.alerts, []);
  assert.ok(inSheet(s, "Turn on precise location").focused);
  assert.equal(s.body.inert, true);
  inSheet(s, "Not now").listeners.click();
  assert.equal(s.sheet(), undefined);
  assert.equal(s.body.inert, false);
  geo.getCurrentPosition((p) => got.push(p));
  await tick();
  assert.equal(got.length, 2);
  assert.equal(s.sheet(), undefined);
});

test("the sheet opens the phone's settings, and says the way when the phone cannot", async () => {
  for (const settings of [true, false]) {
    const geo = geolocation((ok) => ok(here));
    const s = load({ geo, approximate: [true], settings, stored: { shellConsent: String(VERSION) } });
    geo.getCurrentPosition(() => {});
    await tick();
    const open = inSheet(s, "Open phone settings");
    open.listeners.click();
    await tick();
    assert.ok(s.calls.includes("settings"));
    if (settings) { assert.equal(s.sheet(), undefined); continue; }
    assert.equal(open.hidden, true);
    assert.ok(s.sheet().shadow.all().some((n) => n.textContent.startsWith("Open your phone's settings")));
  }
});

test("the back button closes the sheet before the page goes back", async () => {
  const geo = geolocation((ok) => ok(here));
  const s = load({ geo, approximate: [true], stored: { shellConsent: String(VERSION) } });
  geo.getCurrentPosition(() => {});
  await tick();
  assert.equal(s.window.__shell.back(), true);
  assert.equal(s.sheet(), undefined);
  assert.equal(s.window.__shell.back(), false);
});

test("a precise location says nothing", async () => {
  const geo = geolocation((ok) => ok(here));
  const s = load({ geo });
  geo.getCurrentPosition(() => {});
  await tick();
  assert.equal(s.sheet(), undefined);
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
