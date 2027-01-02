// Copies the shared shell code into every app. `node shared/sync.mjs --check` only compares.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import { consentFor } from "./consent.mjs";
import { withLockColors } from "./brand.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(root + p, "utf8");
const located = ["hookka-worker", "houzs-erp", "conts-erp", "houzs-hr"];
const check = process.argv.includes("--check");
let stale = 0;
function put(path, text) {
  if (existsSync(root + path) && read(path) === text) return;
  stale++;
  console.log((check ? "differs: " : "wrote ") + path);
  if (!check) { mkdirSync(dirname(root + path), { recursive: true }); writeFileSync(root + path, text); }
}
function copy(path, from) {
  const bytes = readFileSync(root + from);
  if (existsSync(root + path) && readFileSync(root + path).equals(bytes)) return;
  stale++;
  console.log((check ? "differs: " : "wrote ") + path);
  if (!check) writeFileSync(root + path, bytes);
}
for (const app of ["hookka-worker", "hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects"]) {
  const base = `apps/${app}/`;
  const server = JSON.parse(read(base + "capacitor.config.json")).server.url;
  const slot = "var APP = null;";
  const shell = read("shared/shell.js");
  if (!shell.includes(slot)) throw new Error("shared/shell.js has no place for the app's notice");
  put(base + "www/shell.js", shell.replace(slot, () => `var APP = ${JSON.stringify(consentFor(app, server))};`));
  if (located.includes(app)) put(base + "www/geolocation-shim.js", read("shared/geolocation-shim.js"));
  put(base + "android/app/src/main/java/com/houzscentury/shell/ShellPlugin.java", read("shared/ShellPlugin.java"));
  put(base + "android/app/src/main/java/com/houzscentury/shell/AppLock.java", withLockColors(read("shared/AppLock.java"), app));
  // The unlock screen of both phones shows the store icon.
  copy(base + "www/icon.png", `docs/assets/${app}/icon-512.png`);
  for (const [name, to] of [["launch", "drawable/launch"], ["page", "values/page"], ["page-night", "values-night/page"]]) {
    put(base + `android/app/src/main/res/${to}.xml`, read(`shared/res/${name}.xml`));
  }
  put(base + "android/app/src/main/res/xml/data_extraction_rules.xml", read("shared/data_extraction_rules.xml"));
  put(base + "ios/App/App/SceneDelegate.swift", read("shared/SceneDelegate.swift"));
  const delegate = base + "ios/App/App/AppDelegate.swift";
  const swift = read(delegate);
  // An app that asks for no location carries none of the location code (the marked blocks).
  const tail = read("shared/AppDelegate.tail.swift")
    .replace(located.includes(app) ? /^ *\/\/ \[\/?location\]\n/gm : /^ *\/\/ \[location\]\n[^]*?^ *\/\/ \[\/location\]\n/gm, "");
  put(delegate, swift.slice(0, swift.indexOf("class MainViewController")) + withLockColors(tail, app));
}
if (check && stale) process.exit(1);
