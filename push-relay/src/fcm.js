import { cachedToken, importPem, signJwt } from "./jwt.js";
import { DEAD, SENT, TIMEOUT_MS, failed } from "./results.js";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const RS256 = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
const accessTokens = new Map();

export const validFcmToken = (token) => /^[A-Za-z0-9_:-]{20,4096}$/.test(token);

// null when the secret is absent or unreadable.
export async function fcmConfig(env) {
  try {
    const account = JSON.parse(env.FCM_SERVICE_ACCOUNT);
    if (!account.client_email || !/^[a-z0-9-]{4,64}$/.test(account.project_id)) return null;
    const key = await importPem(account.private_key, RS256);
    return { email: account.client_email, project: account.project_id, key, id: env.FCM_SERVICE_ACCOUNT };
  } catch {
    return null;
  }
}

async function mint(config, fetcher, now) {
  const iat = Math.floor(now / 1000);
  const assertion = await signJwt(
    { alg: "RS256", typ: "JWT" },
    { iss: config.email, scope: SCOPE, aud: TOKEN_URL, iat, exp: iat + 3600 },
    config.key,
    RS256,
  );
  const res = await fetcher(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }).toString(),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(res.status >= 500 || res.status === 429 ? "temporary" : "setup");
  const { access_token: accessToken } = await res.json();
  if (!accessToken) throw new Error("setup");
  return accessToken;
}

export async function sendFcm(config, app, message, alert, fetcher, now) {
  let accessToken;
  try {
    accessToken = await cachedToken(accessTokens, config, now, 50 * 60 * 1000, () => mint(config, fetcher, now));
  } catch (error) {
    return failed(error.message === "setup" ? "setup" : "temporary");
  }
  const res = await fetcher(`https://fcm.googleapis.com/v1/projects/${config.project}/messages:send`, {
    method: "POST",
    headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
    body: JSON.stringify({
      message: {
        token: message.token,
        notification: { body: alert.body },
        data: alert.data,
        // tag, not collapse_key: Google keeps only four collapse keys per phone.
        // The six apps share one Google project, so the app is named here or Google would not check it.
        android: {
          priority: "HIGH",
          restricted_package_name: app,
          ...(alert.lifeSeconds ? { ttl: `${alert.lifeSeconds}s` } : {}),
          ...(alert.collapse ? { notification: { tag: alert.collapse } } : {}),
        },
      },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.ok) return SENT;
  const error = (await res.json().catch(() => null))?.error;
  const code = error?.details?.find((d) => d.errorCode)?.errorCode;
  if (code === "UNREGISTERED") return DEAD;
  if (code === "SENDER_ID_MISMATCH" || code === "INVALID_ARGUMENT" || res.status === 400) return failed("token_rejected");
  if (res.status === 429 || res.status >= 500) return failed("temporary");
  if (res.status === 401) accessTokens.delete(config.id);
  return failed("setup");
}
