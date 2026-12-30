import { cachedToken, importPem, signJwt } from "./jwt.js";
import { DEAD, SENT, TIMEOUT_MS, failed } from "./results.js";

const HOST = "https://api.push.apple.com";
const ES256 = { name: "ECDSA", namedCurve: "P-256" };
const SIGN = { name: "ECDSA", hash: "SHA-256" };
const providerTokens = new Map();

// Hex only: the token goes into the address of the request to Apple.
export const validApnsToken = (token) => /^[0-9a-fA-F]{32,200}$/.test(token);

export async function apnsConfig(env) {
  try {
    const { APNS_KEY_ID: keyId, APNS_TEAM_ID: teamId, APNS_PRIVATE_KEY: pem } = env;
    if (!keyId || !teamId || !pem) return null;
    return { keyId, teamId, key: await importPem(pem, ES256), id: `${teamId}.${keyId}.${pem}` };
  } catch {
    return null;
  }
}

export async function sendApns(config, app, message, alert, fetcher, now) {
  // Apple refuses a token older than an hour, and one remade more than every 20 minutes.
  const jwt = await cachedToken(providerTokens, config, now, 45 * 60 * 1000, () =>
    signJwt({ alg: "ES256", kid: config.keyId }, { iss: config.teamId, iat: Math.floor(now / 1000) }, config.key, SIGN),
  );
  const res = await fetcher(`${HOST}/3/device/${message.token}`, {
    method: "POST",
    headers: {
      authorization: `bearer ${jwt}`,
      "apns-topic": app,
      "apns-push-type": "alert",
      "apns-priority": "10",
      ...(alert.lifeSeconds ? { "apns-expiration": String(Math.floor(now / 1000) + alert.lifeSeconds) } : {}),
      ...(alert.collapse ? { "apns-collapse-id": alert.collapse } : {}),
    },
    body: JSON.stringify({ aps: { alert: { body: alert.body }, sound: "default" }, ...alert.data }),
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.ok) return SENT;
  // Only 410 means the phone is gone. BadDeviceToken also appears when our own setting is wrong.
  if (res.status === 410) return DEAD;
  const reason = (await res.json().catch(() => null))?.reason;
  if (reason === "BadDeviceToken" || reason === "DeviceTokenNotForTopic") return failed("token_rejected");
  if (reason === "ExpiredProviderToken") providerTokens.delete(config.id);
  if (reason === "ExpiredProviderToken" || res.status === 429 || res.status >= 500) return failed("temporary");
  return failed("setup");
}
