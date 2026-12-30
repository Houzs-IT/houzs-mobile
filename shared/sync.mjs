// Copies the shared shell code into every app. `node shared/sync.mjs --check` only compares.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import { consentFor } from "./consent.mjs";
import { associationFiles, entitlements, linksFor, manifestWith } from "./links.mjs";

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
const hosts = {};
for (const app of ["hookka-worker", "hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects"]) {
  const base = `apps/${app}/`;
  const config = JSON.parse(read(base + "capacitor.config.json"));
  const server = config.server.url;
  const links = linksFor(app, server);
  (hosts[links.host] ||= []).push({ id: config.appId, paths: links.paths });
  const slot = "var APP = null;";
  const shell = read("shared/shell.js");
  if (!shell.includes(slot)) throw new Error("shared/shell.js has no place for the app's notice");
  const own = { app, package: config.appId, host: links.host };
  const updateSlot = "var UPDATE = null;";
  if (!shell.includes(updateSlot)) throw new Error("shared/shell.js has no place for the update notice");
  put(base + "www/shell.js", shell
    .replace(slot, () => `var APP = ${JSON.stringify(consentFor(app, server))};`)
    .replace(updateSlot, () => `var UPDATE = ${JSON.stringify(own)};`));
  put(base + "www/links.json", JSON.stringify(links) + "\n");
  const manifest = base + "android/app/src/main/AndroidManifest.xml";
  put(manifest, manifestWith(read(manifest), links));
  put(base + "ios/App/App/App.entitlements", entitlements(links));
  put(base + "android/app/src/main/java/com/houzscentury/shell/Links.java", read("shared/Links.java"));
  if (located.includes(app)) put(base + "www/geolocation-shim.js", read("shared/geolocation-shim.js"));
  put(base + "android/app/src/main/java/com/houzscentury/shell/ShellPlugin.java", read("shared/ShellPlugin.java"));
  put(base + "android/app/src/main/java/com/houzscentury/shell/AppLock.java", read("shared/AppLock.java"));
  put(base + "android/app/src/main/res/xml/data_extraction_rules.xml", read("shared/data_extraction_rules.xml"));
  put(base + "ios/App/App/SceneDelegate.swift", read("shared/SceneDelegate.swift"));
  const delegate = base + "ios/App/App/AppDelegate.swift";
  const swift = read(delegate);
  // An app that asks for no location carries none of the location code (the marked blocks).
  const tail = read("shared/AppDelegate.tail.swift")
    .replace(located.includes(app) ? /^ *\/\/ \[\/?location\]\n/gm : /^ *\/\/ \[location\]\n[^]*?^ *\/\/ \[\/location\]\n/gm, "");
  put(delegate, swift.slice(0, swift.indexOf("class MainViewController")) + tail);
}
for (const [host, apps] of Object.entries(hosts)) {
  for (const [name, text] of Object.entries(associationFiles(apps))) put(`docs/app-links/${host}/.well-known/${name}`, text);
}
if (check && stale) process.exit(1);
