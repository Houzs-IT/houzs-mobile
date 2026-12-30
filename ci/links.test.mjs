import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { PATHS, linksFor, manifestWith } from "../shared/links.mjs";

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const read = (p) => readFileSync(at(p), "utf8");
const config = (app) => JSON.parse(read(`apps/${app}/capacitor.config.json`));
const apps = Object.keys(PATHS);

test("every app claims its own host, and the page it starts on is one of its paths", () => {
  for (const app of apps) {
    const { host, paths } = linksFor(app, config(app).server.url);
    const manifest = read(`apps/${app}/android/app/src/main/AndroidManifest.xml`);
    assert.deepEqual([...manifest.matchAll(/android:host="([^"]+)"/g)].map((m) => m[1]), [host], app);
    assert.equal(manifestWith(manifest, { host, paths }), manifest, app);
    assert.ok(read(`apps/${app}/ios/App/App/App.entitlements`).includes(`<string>applinks:${host}</string>`), app);
    assert.equal(read(`apps/${app}/ios/App/App.xcodeproj/project.pbxproj`).split("CODE_SIGN_ENTITLEMENTS = App/App.entitlements;").length, 3, app);
    const start = new URL(config(app).server.url).pathname.split("/")[1];
    assert.ok(paths.includes(start), `${app} starts on /${start}`);
  }
});

test("on the shared host no path belongs to both apps", () => {
  assert.deepEqual(PATHS["hookka-worker"], ["worker"]);
  assert.ok(!PATHS["hookka-erp"].includes("worker"));
});

// [app, link, what is loaded or null]
const cases = [];
const add = (app, link, out = link) => cases.push([app, link, out]);
const no = (app, link) => add(app, link, null);
const W = "https://erp.hookka.com";
add("hookka-worker", `${W}/worker`);
add("hookka-worker", `${W}/worker/pay?m=1#top`);
add("hookka-worker", "HTTPS://ERP.HOOKKA.COM:443/worker/me", `${W}/worker/me`);
no("hookka-worker", `${W}/`);
no("hookka-worker", `${W}/workers`);
no("hookka-worker", `${W}/dashboard`);
add("hookka-erp", W, `${W}/`);
add("hookka-erp", `${W}/sales/abc%20d`);
no("hookka-erp", `${W}/worker/pay`);
// People outside the company.
for (const path of ["/track", "/book/x1", "/d/x1", "/s/x1", "/p/x1", "/r/x1"]) no("hookka-erp", W + path);
for (const path of ["/survey/x", "/track", "/portal/case/x", "/d/x", "/c/x", "/b/x", "/t/x", "/book/x", "/3pl/x", "/privacy", "/ai-connect"]) {
  no("houzs-erp", `https://erp.houzscentury.com${path}`);
}
no("conts-erp", "https://erp.theconts.com/book/x1");
no("conts-erp", "https://erp.theconts.com/ai-connect?request=x");
add("houzs-hr", "https://hrms.houzscentury.com/myhouzs/payslips");
add("connects", "https://chat.houzscentury.com/inbox/open/x1");
no("connects", "https://chat.houzscentury.com/api/session/handoff");
no("connects", "https://chat.houzscentury.com/privacy");
// Hostile or foreign.
for (const link of [
  "http://erp.hookka.com/worker", "https://evil.example/worker", "https://erp.hookka.com.evil.example/worker",
  "https://erp.hookka.com./worker", "https://evil.example@erp.hookka.com/worker", "https://erp.hookka.com@evil.example/worker",
  "https://erp.hookka.com:8443/worker", "https://erp.hookka.com\\@evil.example/worker", "https:/worker", "//erp.hookka.com/worker",
  "javascript:alert(1)//erp.hookka.com/worker", "file:///worker", "intent://erp.hookka.com/worker", "data:text/html,x",
  "https://erp.hookka.com/worker/../dashboard", "https://erp.hookka.com/worker/%2e%2e/dashboard", "https://erp.hookka.com/worker/.%2E/x",
  "https://erp.hookka.com/worker%2f..%2fdashboard", "https://erp.hookka.com//evil.example/worker", "https://erp.hookka.com/worker/a b",
  "https://erp.hookka.com/worker/\nx", "https://%65rp.hookka.com/worker", `${W}/worker/${"x".repeat(4000)}`, "",
]) no("hookka-worker", link);

const args = cases.map(([app, link]) => {
  const { host, paths } = linksFor(app, config(app).server.url);
  return { link, host, paths };
});
const has = (tool) => spawnSync(tool, ["-version"]).status === 0;
function check(answers) {
  cases.forEach(([app, link, out], i) => assert.equal(answers[i], out ?? "-", `${app} ${JSON.stringify(link)}`));
}
function inTemp(run) {
  const dir = mkdtempSync(join(tmpdir(), "links-"));
  try { return run(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
}
const literal = (s) => JSON.stringify(s);

test("Android loads only this app's own pages", { skip: !has("javac") && "no javac here" }, () => inTemp((dir) => {
  const calls = args.map((a) => `p(Links.accept(${literal(a.link)}, ${literal(a.host)}, new String[] {${a.paths.map(literal).join(",")}}));`);
  writeFileSync(join(dir, "Run.java"), `import com.houzscentury.shell.Links;
public class Run {
  static void p(String s) { System.out.println(s == null ? "-" : s); }
  public static void main(String[] args) {
    ${calls.join("\n    ")}
  }
}
`);
  execFileSync("javac", ["-d", dir, at("shared/Links.java"), join(dir, "Run.java")]);
  check(execFileSync("java", ["-cp", dir, "Run"], { encoding: "utf8" }).split("\n"));
}));

test("the iPhone rules answer the same", { skip: spawnSync("swiftc", ["--version"]).status !== 0 && "no swiftc here" }, () => inTemp((dir) => {
  const rules = /\/\/ links:begin[^\n]*\n([\s\S]*)\/\/ links:end/.exec(read("shared/SceneDelegate.swift"))[1];
  const swift = (s) => '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n") + '"';
  const calls = args.map((a) => `print(shellLink(${swift(a.link)}, host: ${swift(a.host)}, paths: [${a.paths.map(swift).join(",")}])?.absoluteString ?? "-")`);
  writeFileSync(join(dir, "main.swift"), `import Foundation\n${rules}\n${calls.join("\n")}\n`);
  execFileSync("swiftc", ["-o", join(dir, "run"), join(dir, "main.swift")]);
  check(execFileSync(join(dir, "run"), { encoding: "utf8" }).split("\n"));
}));
