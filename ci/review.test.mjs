// What the second review found: windows that replaced the app's screen on an iPhone, the lock after an
// update, the recent-apps card, restarts on a theme change, location texts and the iOS build number.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { consentFor } from "../shared/consent.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const apps = ["hookka-worker", "hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects", "houzs-venture"];
const located = ["hookka-worker", "houzs-erp", "conts-erp", "houzs-hr", "houzs-venture"];
const SITE = "https://site.test";
const tick = () => new Promise((r) => setTimeout(r, 10));

/** shell.js in a page of the site, with what it sent where. */
function page({ platform = "ios", type = "application/pdf", disposition = "", end = "", refused = false, onLine = true, app } = {}) {
  const went = [], fetched = [], opened = [], outside = [], written = [], listeners = {};
  const at = Object.assign(new URL(`${SITE}/orders`), { assign: (u) => went.push(u) });
  const element = () => {
    const el = { style: {}, appendChild() {}, addEventListener() {}, remove() {} };
    el.contentWindow = { document: { open() {}, write: (h) => written.push(h), close() {} } };
    return el;
  };
  const Plugins = {
    Filesystem: { rmdir: async () => {}, writeFile: async ({ path }) => ({ uri: path }) },
    FileViewer: { openDocumentFromLocalPath: async ({ path }) => void opened.push(path) },
  };
  const window = {
    matchMedia: () => ({}), addEventListener() {}, open: (u) => void outside.push(u),
    Capacitor: { getPlatform: () => platform, Plugins },
  };
  window.top = window;
  class FileReader {
    readAsDataURL() { this.result = "data:x;base64,AA=="; setTimeout(() => this.onload(), 0); }
  }
  const code = read("shared/shell.js").replace("var APP = null;", () => `var APP = ${app ? JSON.stringify(consentFor(app, "https://elsewhere.test")) : "null"};`);
  vm.runInNewContext(code, {
    window, navigator: { onLine }, location: at, FileReader, Blob,
    document: { createElement: element, body: element(), addEventListener: (t, fn) => (listeners[t] = fn) },
    fetch: async (url, options) => {
      fetched.push({ url, credentials: options.credentials });
      if (refused) throw new TypeError("Load failed");
      return { ok: true, url: end || new URL(url, SITE).href, headers: { get: () => disposition }, blob: async () => ({ type, text: async () => "<p>report</p>" }) };
    },
    URL: Object.assign(function (u, b) { return new URL(u, b); }, { createObjectURL() {}, revokeObjectURL() {} }),
    HTMLAnchorElement: { prototype: {} }, alert: () => {}, setTimeout, Promise, Object, Array, Number, String,
  });
  const click = async (href) => {
    let kept = true;
    const a = { href, target: "_blank", origin: new URL(href).origin, hasAttribute: () => false, getAttribute: () => null };
    listeners.click({ target: { closest: () => a }, defaultPrevented: false, preventDefault: () => (kept = false) });
    await tick();
    return !kept;
  };
  return { window, went, fetched, opened, outside, written, click };
}

test("iPhone: a file from the site goes to the viewer, fetched once and signed in, and the page stays", async () => {
  for (const url of ["/api/files/7/download?inline=1", "/api/statements/9/pdf", `${SITE}/photos/a.JPG`]) {
    const s = page();
    assert.ok(s.window.open(url, "_blank", "noopener"), url);
    await tick();
    assert.deepEqual(s.went, [], url);
    assert.equal(s.opened.length, 1, url);
    assert.equal(s.fetched.length, 1, url);
    assert.equal(s.fetched[0].credentials, "same-origin", url);
  }
  const link = page();
  assert.equal(await link.click(`${SITE}/api/documents/3/download`), true);
  assert.deepEqual([link.went.length, link.opened.length, link.fetched.length], [0, 1, 1]);
});

test("iPhone: Houzs Venture's exports and stored files go to the viewer, its pages do not", async () => {
  for (const url of ["/files/claims/a/b", "/daily-bank/export?format=pdf", "/payments/voucher-doc?id=1", "/my-payslip/2026-09-01", "/member/crm-media/5"]) {
    const s = page({ app: "houzs-venture" });
    s.window.open(url, "_blank");
    await tick();
    assert.deepEqual([s.went, s.opened.length], [[], 1], url);
    const other = page({ app: "houzs-hr" });
    other.window.open(url, "_blank");
    assert.deepEqual(other.went, [url], `${url} in another app`);
  }
  for (const url of ["/invoices/7", "/statements/7/print", "/payments/requests", "/my-payslip"]) {
    const s = page({ app: "houzs-venture" });
    s.window.open(url, "_blank");
    assert.deepEqual(s.went, [url], url);
  }
});

test("iPhone: a page of the site still navigates, and another site still opens outside", async () => {
  const s = page();
  s.window.open("/assr/12", "_blank");
  s.window.open("https://wa.me/60123", "_blank");
  assert.equal(await s.click(`${SITE}/projects/1`), true);
  assert.deepEqual(s.went, ["/assr/12", `${SITE}/projects/1`]);
  assert.deepEqual(s.outside, ["https://wa.me/60123"]);
  assert.equal(s.fetched.length, 0);
});

test("iPhone: a printable web page from /api/ is shown in a window with Close, a download is saved", async () => {
  const report = page({ type: "text/html;charset=utf-8" });
  report.window.open("/api/reports/schedule", "_blank");
  await tick();
  assert.deepEqual([report.written, report.opened.length, report.fetched.length], [["<p>report</p>"], 0, 1]);
  const saved = page({ type: "text/html", disposition: 'attachment; filename="a.html"' });
  saved.window.open("/api/export", "_blank");
  await tick();
  assert.deepEqual([saved.written.length, saved.opened], [0, ["downloads/a.html"]]);
});

test("iPhone: a file link that leads to the storage address keeps the real file name, and no other site's page is shown", async () => {
  const film = page({ type: "video/mp4", end: "https://storage.test/sign/photos/site-1?token=x" });
  film.window.open("/api/files/7/download", "_blank");
  await tick();
  assert.deepEqual(film.opened, ["downloads/site-1.mp4"]);
  const html = page({ type: "text/html", end: "https://storage.test/sign/a.html" });
  html.window.open("/api/files/8/download", "_blank");
  await tick();
  assert.deepEqual([html.written.length, html.opened], [0, ["downloads/a.html"]]);
});

test("iPhone: a file the page may not read opens in place, but not without a connection", async () => {
  const s = page({ refused: true });
  s.window.open("/api/files/7/download", "_blank");
  await tick();
  assert.deepEqual(s.went, [`${SITE}/api/files/7/download`]);
  const off = page({ refused: true, onLine: false });
  off.window.open("/api/files/7/download", "_blank");
  await tick();
  assert.deepEqual(off.went, []);
});

test("Android: the same file link is left as it was, for the web view to download", async () => {
  const s = page({ platform: "android" });
  s.window.open("/api/files/7/download", "_blank");
  await s.click(`${SITE}/api/files/8/download`);
  assert.deepEqual(s.went, ["/api/files/7/download", `${SITE}/api/files/8/download`]);
  assert.equal(s.fetched.length, 0);
});

test("iPhone: an app that reads the location has both purpose texts, the others have no location code", () => {
  for (const app of apps) {
    const plist = read(`apps/${app}/ios/App/App/Info.plist`);
    const swift = read(`apps/${app}/ios/App/App/AppDelegate.swift`);
    for (const key of ["NSLocationWhenInUseUsageDescription", "NSLocationAlwaysAndWhenInUseUsageDescription"]) {
      assert.equal(plist.includes(`<key>${key}</key>`), located.includes(app), `${app} ${key}`);
    }
    if (located.includes(app)) assert.match(plist, /AlwaysAndWhenInUseUsageDescription<\/key>\s*<string>[^<]*only while it is open\./, app);
    for (const code of ["CoreLocation", "CLLocationManager", "approximateLocation"]) {
      assert.equal(swift.includes(code), located.includes(app), `${app} ${code}`);
    }
    assert.ok(!swift.includes("[location]"), app);
  }
});

// The phone code cannot run here, so these only check that the calls are there.
test("Android: an update is not a first launch, and the recent-apps card never shows the page", () => {
  for (const app of apps) {
    const java = read(`apps/${app}/android/app/src/main/java/com/houzscentury/shell/AppLock.java`);
    assert.match(java, /boolean first = !prefs\.getBoolean\("launched", false\) && shell\.getInt\("consent", 0\) == 0 && !updated\(\);/, app);
    assert.match(java, /lastUpdateTime != info\.firstInstallTime/, app);
    // Android 12 and earlier: on all the time, because switching it on while leaving came too late.
    assert.match(java, /boolean hide = secured\(\);\s*if \(Build\.VERSION\.SDK_INT >= Build\.VERSION_CODES\.TIRAMISU\) activity\.setRecentsScreenshotEnabled\(!hide\);\s*else if \(hide\) [^;]*addFlags\(WindowManager\.LayoutParams\.FLAG_SECURE\);\s*else [^;]*clearFlags/, app);
    assert.match(java, /void onStart\([^}]*?hideFromRecents\(\);/, app);
  }
});

test("Android: a new wallpaper, theme, gender or SIM does not restart the page", () => {
  for (const app of apps) {
    const changes = /android:configChanges="([^"]+)"/.exec(read(`apps/${app}/android/app/src/main/AndroidManifest.xml`))[1].split("|");
    for (const name of ["uiMode", "assetsPaths", "grammaticalGender", "mcc", "mnc"]) assert.ok(changes.includes(name), `${app} ${name}`);
  }
});

test("each iOS release has a higher build number, without a registered device", () => {
  const release = read(".github/workflows/ios-release.yml");
  assert.match(release, /build="\$\(\(GITHUB_RUN_NUMBER \+ 5\)\)\.\$GITHUB_RUN_ATTEMPT"/);
  assert.match(release, /CURRENT_PROJECT_VERSION="\$build" CODE_SIGNING_ALLOWED=NO archive/);
  assert.match(release, /-exportArchive[^\n]*\n[^\n]*"\$\{key\[@\]\}"/);
});
