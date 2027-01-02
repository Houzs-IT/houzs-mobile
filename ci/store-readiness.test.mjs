// What a store review found: the offline page's reload loop, what the phone hides and says, and texts
// that must match what the systems do.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { consentFor } from "../shared/consent.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const apps = ["hookka-worker", "hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects"];
const server = (app) => JSON.parse(read(`apps/${app}/capacitor.config.json`)).server.url;
const tick = () => new Promise((r) => setTimeout(r, 5));

/** Loads an app's offline page once. `session` survives between loads, as sessionStorage does. */
async function offlinePage(app, session, { answers = true, at = 0, internet = false } = {}) {
  const html = read(`apps/${app}/www/index.html`);
  const shown = { offline: { hidden: false }, away: { hidden: true }, refused: { hidden: true } };
  const went = [], waits = [], net = { up: answers };
  vm.runInNewContext(html.split("<script>")[1].split("</script>")[0], {
    fetch: (url) => ((url.includes("github.io") ? internet : net.up) ? Promise.resolve() : Promise.reject(new Error("offline"))),
    location: { replace: (u) => went.push(u) },
    document: { getElementById: (id) => shown[id] },
    sessionStorage: { getItem: (k) => session[k] ?? null, setItem: (k, v) => void (session[k] = v) },
    Date: { now: () => 1_000_000 + at }, Number, String,
    setTimeout: (fn) => waits.push(fn),
  });
  await tick();
  return { html, shown, went, waits, net };
}

test("the offline page returns once by itself, then stops when the server keeps answering with an error", async () => {
  for (const app of apps) {
    const session = {};
    const first = await offlinePage(app, session);
    assert.equal(first.went.length, 1, `${app}: the first return is at once`);
    const second = await offlinePage(app, session, { at: 2000 });
    assert.deepEqual(second.went, [], `${app}: a second return within 30 seconds would loop`);
    assert.equal(second.shown.refused.hidden, false, app);
    assert.equal(second.shown.offline.hidden, true, app);
    assert.ok(second.html.includes(`<a href="${first.went[0]}">`), `${app}: the button stays`);
    const later = await offlinePage(app, session, { at: 40_000 });
    assert.equal(later.went.length, 1, `${app}: later it tries again`);
    for (const words of ["No internet connection", "opens by itself when you are back online", "answered with an error", ">Try again</a>"]) assert.ok(first.html.includes(words), `${app}: ${words}`);
  }
});

test("a network that comes back still returns by itself, however soon after the last try", async () => {
  const session = {};
  await offlinePage("houzs-erp", session);
  const s = await offlinePage("houzs-erp", session, { at: 2000, answers: false });
  assert.deepEqual(s.went, []);
  assert.equal(s.shown.refused.hidden, true);
  s.net.up = true;
  s.waits.shift()();
  await tick();
  assert.equal(s.went.length, 1);
});

test("the offline page does not say there is no internet when only the system is away", async () => {
  const none = await offlinePage("houzs-erp", {}, { answers: false });
  assert.deepEqual([none.shown.offline.hidden, none.shown.away.hidden], [false, true]);
  const other = await offlinePage("houzs-erp", {}, { answers: false, internet: true });
  assert.deepEqual([other.shown.offline.hidden, other.shown.away.hidden], [true, false]);
  assert.match(other.html, /Cannot reach Houzs ERP/);
});

test("the Face ID text says what the lock does", () => {
  for (const app of apps) {
    assert.match(read(`apps/${app}/ios/App/App/Info.plist`), /<key>NSFaceIDUsageDescription<\/key>\s*<string>Unlocks the app with Face ID when you open it or come back to it\.<\/string>/, app);
  }
});

test("an iPhone app that may record a video says why it wants the microphone", () => {
  for (const app of ["hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects"]) {
    assert.match(read(`apps/${app}/ios/App/App/Info.plist`), /<key>NSMicrophoneUsageDescription<\/key>\s*<string>[^<]{10,}<\/string>/, app);
  }
});

// The phone code cannot run here, so these only check that the calls are there. The build compiles them.
test("the recent-apps view gets no picture of the screen", () => {
  for (const app of apps) {
    assert.match(read(`apps/${app}/android/app/src/main/java/com/houzscentury/shell/AppLock.java`), /setRecentsScreenshotEnabled\(!hide\)/, app);
    const swift = read(`apps/${app}/ios/App/App/AppDelegate.swift`);
    assert.match(swift, /leftAt = now\(\)\s*hide\(\)/, `${app}: covered on leaving`);
    assert.match(swift, /shade\?\.isHidden = true\s*shade = nil/, `${app}: uncovered on return`);
  }
});

test("an Android web view too old for the helper script is said, not passed over", () => {
  for (const app of apps) {
    const java = read(`apps/${app}/android/app/src/main/java/com/houzscentury/shell/ShellPlugin.java`);
    assert.match(java, /} else {\s*web\.post\(this::requireNewerWebView\);/, app);
    // The first-launch notice may not be skipped: the message stays, and offers the browser instead.
    assert.match(java, /void requireNewerWebView\(\)[\s\S]*?setCancelable\(false\)[\s\S]*?BUTTON_NEGATIVE[\s\S]*?ACTION_VIEW/, app);
    assert.match(java, /market:\/\/details\?id=/, app);
  }
});

// The table in docs/store-forms.md says "tick exactly these": the app's own manifest must say the same.
test("each iPhone privacy manifest declares what the store form's Apple table says", () => {
  const forms = read("docs/store-forms.md");
  const table = forms.slice(forms.indexOf("## Apple: App Privacy"), forms.indexOf("## Google Play: Data safety"));
  const order = ["hookka-worker", "hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects"];
  const rows = {
    Name: "Name", "Email Address": "EmailAddress", "Phone Number": "PhoneNumber", "Physical Address": "PhysicalAddress",
    "User ID": "UserID", Contacts: "Contacts", "Photos or Videos": "PhotosorVideos", "Audio Data": "AudioData",
    "Emails or Text Messages": "EmailsOrTextMessages", "Precise Location": "PreciseLocation", "Payment Info": "PaymentInfo",
    "Other Financial Info": "OtherFinancialInfo", Health: "Health", "Sensitive Info": "SensitiveInfo",
    "Other User Content": "OtherUserContent", "Other Data Types": "OtherDataTypes", "Crash Data": "CrashData",
    "Performance Data": "PerformanceData", "Product Interaction": "ProductInteraction",
  };
  for (const [name, key] of Object.entries(rows)) {
    const cells = table.split("\n").find((l) => l.startsWith(`| ${name} |`) || l.startsWith(`| ${name} (`)).split("|").slice(2, -1).map((c) => c.trim());
    order.forEach((app, i) => {
      const declared = read(`apps/${app}/ios/App/App/PrivacyInfo.xcprivacy`).includes(`<string>NSPrivacyCollectedDataType${key}</string>`);
      assert.equal(declared, cells[i] === "yes", `${app}: ${name}`);
    });
  }
});

const page = (app) => read(`docs/privacy/${app}.html`);
const notice = (app) => consentFor(app, server(app)).parts.map((p) => p.data).join(" ");
const has = (text, ...words) => words.forEach((w) => assert.ok(text.includes(w), w));
const section = (file, from, to) => {
  const s = read(file);
  return s.slice(s.indexOf(from), s.indexOf(to, s.indexOf(from) + from.length));
};

test("a breakdown report's location is said wherever location is listed", () => {
  has(read("apps/houzs-erp/ios/App/App/Info.plist"), "report a vehicle breakdown");
  has(notice("houzs-erp"), "report a vehicle breakdown", "kerosakan kenderaan", "车辆故障");
  has(page("houzs-erp"), "report a vehicle breakdown", "kerosakan kenderaan");
  has(section("docs/store-forms.md", "### Houzs ERP", "### The Conts ERP"), "Vehicle breakdown");
});

test("Houzs ERP: project chat is declared", () => {
  assert.match(read("docs/store-forms.md"), /\| Messages: other in-app messages \| no \| no \| yes \|/);
  has(page("houzs-erp"), "project chat", "sembang projek");
  has(notice("houzs-erp"), "project chats", "sembang projek", "项目聊天");
});

test("Hookka Worker: leave reasons and problem photos are declared", () => {
  has(page("hookka-worker"), "For medical leave the reason can be health information", "Problem reports and quality checks", "Permohonan cuti");
  has(notice("hookka-worker"), "leave applications", "photos of work problems", "请假申请");
});

test("The Conts ERP: field staff leave reasons are declared", () => {
  has(page("conts-erp"), "Leave applications", "For medical leave the reason can be health information", "Permohonan cuti");
  has(notice("conts-erp"), "leave applications", "permohonan cuti", "请假申请");
});

test("Hookka ERP: workers' clock-in photos and locations are declared", () => {
  has(page("hookka-erp"), "clock-in photos and locations", "gambar dan lokasi daftar masuk");
});

test("Connects: what it keeps about staff is said, and no attendance it does not have", () => {
  has(page("connects"), "phone number, department", "Profile photo and online status", "when you were last seen");
  assert.ok(!page("connects").includes("attendance"));
  assert.ok(!page("connects").includes("kehadiran"));
  has(page("houzs-hr"), "attendance records are needed");
});

test("the second name inside The Conts ERP is in the listing, the review note and the privacy page", () => {
  has(section("docs/store-listings.md", "## The Conts ERP", "## Houzs HR"), "Dream Crafter");
  has(section("docs/store-forms.md", "### The Conts ERP", "### Houzs HR"), "Dream Crafter");
  has(page("conts-erp"), "Dream Crafter");
});

test("the listings and review notes promise only what the reviewer can reach", () => {
  const listing = section("docs/store-listings.md", "## The Conts ERP", "## Houzs HR");
  assert.ok(!listing.includes("owner statements and expenses"));
  has(listing, "not in the phone menu");
  has(section("docs/store-forms.md", "### The Conts ERP", "### Houzs HR"), "Menu > Owners > open an owner");
  has(section("docs/store-forms.md", "### Houzs HR", "### Connects"), "Every function of the staff app is open", "needs a PDF or Word file");
});

test("the two Hookka apps are not called separate systems", () => {
  const note = section("docs/store-forms.md", "### Hookka Worker", "### Hookka ERP");
  assert.ok(!note.includes("separate app and system"));
  has(note, "use the same company system");
});

test("each review note says which promised parts the review account cannot open", () => {
  const note = (from, to) => section("docs/store-forms.md", from, to);
  has(note("### Houzs ERP", "### The Conts ERP"), "separate full copy", "Some finance lists start empty", "1024 points or wider", "only this layout has it", "in the phone layout only");
  has(note("### The Conts ERP", "### Houzs HR"), "Not available:", "There is no renovation worker account", "choose last month", "Save payslip as PDF", "Demo home fair");
  has(note("### Connects", "## App access"), "cannot be completed with it", "outside AI app", "another company", "WhatsApp Manager");
  const worker = note("### Hookka Worker", "### Hookka ERP");
  has(worker, "Save payslip as PDF", "Print, save");
});

test("an app that asks for precise location has a reason for Google", () => {
  const reasons = section("docs/store-forms.md", "### Precise location declaration", "## Notes for the reviewer");
  const names = { "hookka-worker": "Hookka Worker", "hookka-erp": "Hookka ERP", "houzs-erp": "Houzs ERP", "conts-erp": "The Conts ERP", "houzs-hr": "Houzs HR", connects: "Connects" };
  for (const app of apps) {
    const asks = read(`apps/${app}/android/app/src/main/AndroidManifest.xml`).includes("ACCESS_FINE_LOCATION");
    assert.equal(reasons.includes(`| ${names[app]} |`), asks, app);
  }
});
