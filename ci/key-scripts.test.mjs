// apple-key.sh with a stand-in gh, google-key.sh with a throwaway keystore and a stand-in pepk, each in a
// throwaway HOME. Neither shows what the real GitHub or the real pepk do.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, statSync, rmSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = (n) => fileURLToPath(new URL(`../scripts/${n}`, import.meta.url));
const MARK = "SECRET-KEY-BODY";
const ISSUER = "11111111-2222-3333-4444-555555555555";

test("apple-key.sh: plan changes nothing; apply stores four secrets, restricts to main, moves the key", () => {
  const home = mkdtempSync(join(tmpdir(), "home-"));
  const bin = join(home, "bin");
  mkdirSync(bin);
  mkdirSync(join(home, "Downloads"));
  // A gh that writes down what it was asked and keeps what it was given.
  writeFileSync(join(bin, "gh"), `#!/usr/bin/env bash
echo "$*" >> "$HOME/calls"
case "$*" in
  "auth status") ;;
  *"--method POST"*) echo main >> "$HOME/branches" ;;
  *"--method PUT"*) cat > /dev/null ;;
  *deployment-branch-policies*) cat "$HOME/branches" 2>/dev/null || true ;;
  "secret set "*) cat > "$HOME/secret.$3" ;;
  "secret list "*) for f in "$HOME"/secret.*; do echo "\${f##*secret.}"; done ;;
esac
`, { mode: 0o755 });
  const key = `-----BEGIN PRIVATE KEY-----\n${MARK}\n-----END PRIVATE KEY-----\n`;
  const old = join(home, "Downloads", "AuthKey_OLDOLDOLD1.p8");
  writeFileSync(old, key);
  utimesSync(old, new Date(2020, 0, 1), new Date(2020, 0, 1));
  const file = join(home, "Downloads", "AuthKey_ABCDE12345.p8");
  writeFileSync(file, key);

  const run = (args, input = `${ISSUER}\nTEAM123456\n`) =>
    spawnSync("bash", [script("apple-key.sh"), ...args], { input, encoding: "utf8", env: { HOME: home, PATH: `${bin}:/usr/bin:/bin` } });

  const plan = run([]);
  assert.equal(plan.status, 0, plan.stderr);
  assert.equal(readFileSync(join(home, "calls"), "utf8"), "auth status\n");
  assert.ok(existsSync(file));

  assert.notEqual(run(["--apply"], "nonsense\nTEAM123456\n").status, 0);

  const done = run(["--apply"]);
  assert.equal(done.status, 0, done.stderr);
  const secret = (n) => readFileSync(join(home, `secret.${n}`), "utf8");
  assert.deepEqual([secret("APPLE_TEAM_ID"), secret("ASC_KEY_ID"), secret("ASC_ISSUER_ID"), secret("ASC_KEY_P8")], ["TEAM123456", "ABCDE12345", ISSUER, key]);
  const calls = readFileSync(join(home, "calls"), "utf8");
  assert.match(calls, /--method PUT repos\/Houzs-IT\/houzs-mobile\/environments\/app-store/);
  assert.match(calls, /--method POST .*deployment-branch-policies -f name=main -f type=branch/);
  assert.match(calls, /secret set ASC_KEY_P8 --repo Houzs-IT\/houzs-mobile --env app-store/);
  const moved = join(home, ".appstoreconnect", "private_keys", "AuthKey_ABCDE12345.p8");
  assert.ok(!existsSync(file));
  assert.equal(statSync(moved).mode & 0o777, 0o600);
  for (const out of [plan.stdout, plan.stderr, done.stdout, done.stderr, calls]) assert.ok(!out.includes(MARK), "the key is never printed or put on a command line");

  // Another branch already allowed: refuse, and store nothing.
  rmSync(join(home, "secret.ASC_KEY_P8"));
  writeFileSync(join(home, "branches"), "main\ndev\n");
  const refused = run(["--apply"]);
  assert.notEqual(refused.status, 0);
  assert.ok(!existsSync(join(home, "secret.ASC_KEY_P8")));
  rmSync(home, { recursive: true });
});

const jdk = [process.env.JAVA_HOME, "/opt/homebrew/opt/openjdk@21"].find((d) => d && existsSync(join(d, "bin", "javac")));
const expect = existsSync("/usr/bin/expect");

// Stand-in for pepk.jar: asks for the passwords the way a Java console tool does and opens the keystore with them.
const PEPK = `import java.io.*; import java.security.*;
public class Pepk {
  public static void main(String[] args) throws Exception {
    var opt = new java.util.HashMap<String, String>();
    for (var a : args) { var kv = a.split("=", 2); opt.put(kv[0], kv.length > 1 ? kv[1] : ""); }
    var console = System.console();
    var store = console.readPassword("Enter the password for store '%s':", opt.get("--keystore"));
    var key = console.readPassword("Enter the password for key '%s':", opt.get("--alias"));
    var ks = KeyStore.getInstance(new File(opt.get("--keystore")), store);
    if (ks.getKey(opt.get("--alias"), key) == null) throw new Exception("no such key");
    try (var out = new FileWriter(opt.get("--output"))) { out.write("packed " + String.join(" ", args)); }
    System.out.println("done");
  }
}
`;

test("google-key.sh: answers pepk's prompts from keystore.properties, shows no password", { skip: !(jdk && expect) && "needs a JDK and expect" }, () => {
  const home = mkdtempSync(join(tmpdir(), "home-"));
  const signing = join(home, "Desktop", "houzs-mobile", "signing");
  const downloads = join(home, "Downloads");
  mkdirSync(signing, { recursive: true });
  mkdirSync(downloads);
  // Characters that would break a shell or Tcl if the script were careless.
  const password = "pa ss$[x]{y};\"z!";
  const sh = (cmd, args, cwd) => {
    const r = spawnSync(join(jdk, "bin", cmd), args, { cwd, encoding: "utf8" });
    assert.equal(r.status, 0, r.stdout + r.stderr);
  };
  sh("keytool", ["-genkeypair", "-keystore", join(signing, "test.jks"), "-storepass", password, "-keypass", password, "-alias", "testkey", "-keyalg", "RSA", "-keysize", "2048", "-validity", "2", "-dname", "CN=test"]);
  const props = (pw) => writeFileSync(join(signing, "keystore.properties"), `storeFile=test.jks\nstorePassword=${pw}\nkeyAlias=testkey\nkeyPassword=${pw}\n`);
  props(password);
  writeFileSync(join(downloads, "Pepk.java"), PEPK);
  sh("javac", ["-d", "classes", "Pepk.java"], downloads);
  sh("jar", ["--create", "--file", "pepk.jar", "--main-class", "Pepk", "-C", "classes", "."], downloads);
  writeFileSync(join(downloads, "encryption_public_key.pem"), "stand-in");

  const run = (app) => spawnSync("bash", [script("google-key.sh"), app], { encoding: "utf8", env: { HOME: home, PATH: "/usr/bin:/bin", JAVA_HOME: jdk } });
  const ok = run("hookka-worker");
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  const zip = join(home, "Desktop", "上架资料", "google-key", "hookka-worker-pepk.zip");
  const packed = readFileSync(zip, "utf8");
  assert.match(packed, /--include-cert --rsa-aes-encryption --encryption-key-path=/);
  assert.equal(statSync(zip).mode & 0o777, 0o600);
  for (const text of [ok.stdout, ok.stderr, packed]) assert.ok(!text.includes(password), "no password on screen or on pepk's command line");

  props("wrong-password");
  const bad = run("hookka-worker");
  assert.notEqual(bad.status, 0);
  assert.ok(!existsSync(zip));
  assert.ok(!(bad.stdout + bad.stderr).includes("wrong-password"));
  assert.notEqual(run("no-such-app").status, 0);
  rmSync(home, { recursive: true });
});
