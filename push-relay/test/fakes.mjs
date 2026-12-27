// Stand-ins for Google and Apple. They check the signatures with the matching public keys,
// so a badly built token fails here the way it would there. All keys are made on the spot.
import { generateKeyPairSync, verify } from "node:crypto";
import { DailyCounter } from "../src/counter.js";

const pkcs8 = (key) => key.export({ type: "pkcs8", format: "pem" });

export function makeKeys() {
  const google = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const apple = generateKeyPairSync("ec", { namedCurve: "P-256" });
  return {
    google,
    apple,
    env: {
      FCM_SERVICE_ACCOUNT: JSON.stringify({
        client_email: "relay@example-project.iam.example",
        project_id: "example-project",
        private_key: pkcs8(google.privateKey),
      }),
      APNS_KEY_ID: "KEYID12345",
      APNS_TEAM_ID: "TEAMID1234",
      APNS_PRIVATE_KEY: pkcs8(apple.privateKey),
    },
  };
}

function readJwt(jwt, publicKey, options) {
  const [header, claims, signature] = jwt.split(".");
  const ok = verify("sha256", Buffer.from(`${header}.${claims}`), { key: publicKey, ...options }, Buffer.from(signature, "base64url"));
  if (!ok) return null;
  return { header: JSON.parse(Buffer.from(header, "base64url")), claims: JSON.parse(Buffer.from(claims, "base64url")) };
}

export const fcmError = (status, errorCode) =>
  Response.json({ error: { code: status, details: errorCode ? [{ errorCode }] : [] } }, { status });
export const apnsError = (status, reason) => Response.json({ reason }, { status });

export function fakeProviders(keys, answers = {}) {
  const seen = { tokenMints: 0, fcm: [], apns: [], calls: [], open: 0, mostOpen: 0 };
  const fetcher = async (url, init) => {
    seen.calls.push({ url, init });
    seen.open++;
    seen.mostOpen = Math.max(seen.mostOpen, seen.open);
    await new Promise((done) => setImmediate(done));
    seen.open--;
    const { hostname, pathname } = new URL(url);
    if (hostname === "oauth2.googleapis.com") {
      seen.tokenMints++;
      if (answers.oauth) return answers.oauth();
      const jwt = readJwt(new URLSearchParams(init.body).get("assertion"), keys.google.publicKey);
      if (!jwt || jwt.claims.scope !== "https://www.googleapis.com/auth/firebase.messaging") return new Response("", { status: 400 });
      return Response.json({ access_token: "fake-access-token" });
    }
    if (hostname === "fcm.googleapis.com") {
      if (pathname !== "/v1/projects/example-project/messages:send") return fcmError(404);
      if (init.headers.authorization !== "Bearer fake-access-token") return fcmError(401);
      const { message } = JSON.parse(init.body);
      seen.fcm.push(message);
      return answers.fcm?.(message.token) ?? Response.json({ name: "projects/example-project/messages/1" });
    }
    if (hostname === "api.push.apple.com") {
      const jwt = readJwt(init.headers.authorization.replace(/^bearer /, ""), keys.apple.publicKey, { dsaEncoding: "ieee-p1363" });
      if (!jwt || jwt.header.kid !== "KEYID12345" || jwt.claims.iss !== "TEAMID1234") return apnsError(403, "InvalidProviderToken");
      const token = pathname.replace("/3/device/", "");
      seen.apns.push({ token, headers: init.headers, body: JSON.parse(init.body) });
      return answers.apns?.(token) ?? new Response(null, { status: 200 });
    }
    throw new Error(`unexpected host ${hostname}`);
  };
  return { fetcher, seen };
}

export function fakeCounters() {
  const objects = new Map();
  return {
    stored: () => [...objects.values()].map((o) => Object.fromEntries(o.data)),
    idFromName: (name) => name,
    get(name) {
      if (!objects.has(name)) {
        const data = new Map();
        const storage = { get: async (k) => data.get(k), put: async (k, v) => void data.set(k, v) };
        objects.set(name, { data, object: new DailyCounter({ storage }) });
      }
      return { fetch: (url, init) => objects.get(name).object.fetch(new Request(url, init)) };
    },
  };
}
