// The unlock screen. The phone code cannot run here, so these check its words, its colours and that
// the rules it must keep are still there. The builds compile it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COLORS, withLockColors } from "../shared/brand.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(root + p, "utf8");
const apps = ["hookka-worker", "hookka-erp", "houzs-erp", "conts-erp", "houzs-hr", "connects"];
const java = (app) => read(`apps/${app}/android/app/src/main/java/com/houzscentury/shell/AppLock.java`);
const swift = (app) => read(`apps/${app}/ios/App/App/AppDelegate.swift`);

function light(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

test("every app's unlock button can be read and stands out, on a light and a dark phone", () => {
  assert.deepEqual(Object.keys(COLORS).sort(), [...apps].sort());
  for (const app of apps) {
    for (const [look, page] of [["light", "#ffffff"], ["dark", "#16181c"]]) {
      const [button, words, pale, link] = COLORS[app][look];
      assert.ok(contrast(button, words) >= 4.5, `${app} ${look}: words on the button`);
      assert.ok(contrast(button, page) >= 3, `${app} ${look}: the button on the page`);
      assert.ok(contrast(link, page) >= 4.5, `${app} ${look}: links on the page`);
      assert.ok(contrast(link, look === "light" ? "#f7f8f7" : "#1c1f24") >= 4.5, `${app} ${look}: links on the notice`);
      assert.ok(contrast(link, pale) >= 3, `${app} ${look}: a picture on its pale square`);
    }
  }
  for (const [ink, page] of [["#566066", "#ffffff"], ["#566066", "#f7f8f7"], ["#566066", "#e3e7e6"], ["#a9b0b8", "#16181c"], ["#a9b0b8", "#2c3138"]]) assert.ok(contrast(ink, page) >= 4.5);
});

test("each app carries its own colours and its own icon", () => {
  for (const app of apps) {
    for (const source of [java(app), swift(app)]) {
      assert.equal(withLockColors(source, app), source, app);
      assert.equal(source.match(/BRAND[^\n]*0x[^\n]*\/\/ sync/g).length, 1, app);
    }
    assert.deepEqual(readFileSync(`${root}apps/${app}/www/icon.png`), readFileSync(`${root}docs/assets/${app}/icon-512.png`), app);
  }
});

test("the lock code is in English only", () => {
  for (const file of ["shared/AppLock.java", "shared/AppDelegate.tail.swift"]) assert.doesNotMatch(read(file), /[⺀-鿿＀-￯]/, file);
});

test("Android: the rules of the lock are unchanged", () => {
  const code = java("houzs-erp");
  assert.match(code, /LIMIT_MS = 5 \* 60 \* 1000L;/);
  assert.match(code, /if \(!locked && leftAt > 0 && SystemClock\.elapsedRealtime\(\) - leftAt >= LIMIT_MS\)/);
  assert.match(code, /locked = !first && !recent;/);
  assert.match(code, /if \(!secured\(\)\) \{\s*unlock\(\);/);
  assert.match(code, /cover\.setCancelable\(false\);[\s\S]*?moveTaskToBack\(true\)/);
  // A window of its own covers a picker the page left open.
  assert.match(code, /cover = new ComponentDialog\(activity/);
  // "That did not match" is about this prompt, not about one that was closed before.
  assert.equal(code.match(/misses = 0;\n\s*asking = true;/g).length, 2);
  // The PIN button goes straight to the PIN, and is not there when the main button already does.
  assert.match(code, /setAllowedAuthenticators\(tooMany \|\| pinFirst \? BiometricManager\.Authenticators\.DEVICE_CREDENTIAL\s*:/);
  assert.match(code, /if \(shown != Way\.PIN\) foot\.addView\(pinButton\(\)/);
  // The sensor is named only after the phone said that a finger is set up.
  assert.match(code, /hasEnrolledFingerprints\(\)\) return Way\.FINGERPRINT;/);
});

test("iPhone: the rules of the lock are unchanged, and Face ID is named only where it works", () => {
  const code = swift("houzs-erp");
  assert.match(code, /limit: TimeInterval = 5 \* 60\n/);
  assert.match(code, /if launched \{ lock\(\) \}/);
  assert.match(code, /evaluatePolicy\(\.deviceOwnerAuthentication, /);
  assert.match(code, /func lock\(\) \{\s*guard secured\(\)/);
  assert.equal(code.match(/windowLevel = \.alert \+ 1/g).length, 2);
  assert.match(code, /guard context\.canEvaluatePolicy\(\.deviceOwnerAuthenticationWithBiometrics, error: nil\) else \{ return \.passcode \}/);
  assert.match(code, /case \.faceID: return \.face/);
  // The passcode button asks for the passcode only, and is not there when the main button already does.
  assert.match(code, /SecAccessControlCreateWithFlags\(nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, \.devicePasscode, nil\)/);
  assert.match(code, /passcode\.isHidden = way == \.passcode/);
  // The picture tests find the button by these words.
  assert.equal(code.match(/return "Unlock with [^"]+"/g).length, 3);
  assert.match(read("ci/uitest/Tests/Shots.swift"), /label BEGINSWITH 'Unlock with '/);
});
