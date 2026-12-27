import { apnsConfig, sendApns, validApnsToken } from "./apns.js";
import { fcmConfig, sendFcm, validFcmToken } from "./fcm.js";
import { reserve } from "./counter.js";
import { NOT_CONFIGURED, failed } from "./results.js";
import { LIFE_SECONDS, TYPES, sentence } from "./types.js";

// Which system may send to which app. The app ids are the ones in ../apps.tsv.
export const CALLERS = {
  hookka: { secret: "CALLER_KEY_HOOKKA", apps: ["com.hookka.worker", "com.hookka.erp"] },
  "houzs-erp": { secret: "CALLER_KEY_HOUZS_ERP", apps: ["com.houzscentury.erp"] },
  conts: { secret: "CALLER_KEY_CONTS", apps: ["com.theconts.erp"] },
  hrms: { secret: "CALLER_KEY_HRMS", apps: ["com.houzscentury.hr"] },
  connect: { secret: "CALLER_KEY_CONNECT", apps: ["com.houzscentury.connect"] },
};

export const MAX_BATCH = 100;
export const DEFAULT_DAILY_LIMIT = 5000;
const AT_ONCE = 6;
const MAX_BODY = 600_000;
const MIN_KEY = 32;

const reply = (status, body) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const refuse = (status, error) => reply(status, { error });

async function digest(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

function same(a, b) {
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function identify(env, request) {
  const set = Object.entries(CALLERS).filter(([, c]) => (env[c.secret] ?? "").length >= MIN_KEY);
  // A value pasted into two systems would give one of them the other's apps, so it counts for neither.
  const usable = set.filter(([, c]) => set.filter(([, o]) => env[o.secret] === env[c.secret]).length === 1);
  if (usable.length === 0) return { error: refuse(503, "not_configured") };
  const presented = /^Bearer (.+)$/.exec(request.headers.get("authorization") ?? "")?.[1];
  if (presented) {
    const given = await digest(presented);
    for (const [name, caller] of usable) {
      if (same(given, await digest(env[caller.secret]))) return { name, caller };
    }
  }
  return { error: refuse(401, "unauthorized") };
}

function dailyLimit(env) {
  return /^\d{1,7}$/.test(env.DAILY_LIMIT ?? "") ? Number(env.DAILY_LIMIT) : DEFAULT_DAILY_LIMIT;
}

const opaque = (value) => value == null || (typeof value === "string" && /^[A-Za-z0-9_.:-]{1,64}$/.test(value));

async function status(env, name, caller, now) {
  let daily = null;
  if (env.DAILY_COUNTER) {
    const limit = dailyLimit(env);
    daily = await reserve(env, name, 0, limit, now).then(({ used }) => ({ used, limit }), () => null);
  }
  // Without the counter nothing is sent, so nothing is ready.
  const ready = {
    android: daily !== null && (await fcmConfig(env)) !== null,
    ios: daily !== null && (await apnsConfig(env)) !== null,
  };
  return reply(200, { ready, apps: caller.apps, daily });
}

async function send(request, env, name, caller, fetcher, now) {
  const text = await request.text();
  if (text.length > MAX_BODY) return refuse(413, "too_large");
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return refuse(400, "bad_json");
  }
  const { app, type, ref, collapse, messages } = body ?? {};
  if (!caller.apps.includes(app)) return refuse(403, "app_not_allowed");
  if (typeof type !== "string" || !Object.hasOwn(TYPES, type)) return refuse(400, "unknown_type");
  if (!opaque(ref) || !opaque(collapse)) return refuse(400, "bad_ref");
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > MAX_BATCH) return refuse(400, "bad_messages");
  if (messages.some((m) => typeof m?.token !== "string" || (m.platform !== "android" && m.platform !== "ios"))) {
    return refuse(400, "bad_messages");
  }

  const configs = { android: await fcmConfig(env), ios: await apnsConfig(env) };
  const valid = { android: validFcmToken, ios: validApnsToken };
  const results = messages.map((m) => {
    if (!configs[m.platform] || !env.DAILY_COUNTER) return NOT_CONFIGURED;
    return valid[m.platform](m.token) ? null : failed("token_rejected");
  });

  const waiting = results.flatMap((r, i) => (r ? [] : [i]));
  if (waiting.length > 0) {
    let granted = 0;
    let why = "daily_limit";
    try {
      ({ granted } = await reserve(env, name, waiting.length, dailyLimit(env), now));
    } catch {
      why = "temporary";
    }
    for (const i of waiting.splice(granted)) results[i] = failed(why);
  }

  const data = { type, ...(ref ? { ref } : {}) };
  async function work() {
    for (let i = waiting.shift(); i !== undefined; i = waiting.shift()) {
      const message = messages[i];
      const alert = { body: sentence(type, message.lang), data, collapse, lifeSeconds: LIFE_SECONDS[type] };
      try {
        results[i] =
          message.platform === "android"
            ? await sendFcm(configs.android, app, message, alert, fetcher, now)
            : await sendApns(configs.ios, app, message, alert, fetcher, now);
      } catch {
        // The error is not logged: a network error can quote the address, which holds the phone's token.
        results[i] = failed("temporary");
      }
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, work));

  const counts = { sent: 0, dead: 0, failed: 0, not_configured: 0 };
  for (const r of results) counts[r.status]++;
  console.log(JSON.stringify({ caller: name, app, type, ...counts }));
  return reply(200, { results });
}

export async function handle(request, env, fetcher, now) {
  const { pathname } = new URL(request.url);
  const route = `${request.method} ${pathname}`;
  if (route !== "POST /send" && route !== "GET /status") return refuse(404, "not_found");
  try {
    const { error, name, caller } = await identify(env, request);
    if (error) return error;
    if (route === "GET /status") return await status(env, name, caller, now);
    return await send(request, env, name, caller, fetcher, now);
  } catch {
    console.log(JSON.stringify({ error: "relay_error" }));
    return refuse(500, "internal");
  }
}
