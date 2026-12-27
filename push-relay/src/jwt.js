export function b64url(data) {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function importPem(pem, algorithm) {
  const raw = atob(String(pem).replace(/-----[^-]+-----/g, "").replace(/\\n|\s/g, ""));
  const der = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  return crypto.subtle.importKey("pkcs8", der, algorithm, false, ["sign"]);
}

export async function signJwt(header, claims, key, algorithm) {
  const input = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(claims))}`;
  const signature = await crypto.subtle.sign(algorithm, key, new TextEncoder().encode(input));
  return `${input}.${b64url(signature)}`;
}

// One token per credential. Only a finished token outlives the request: a promise left behind by a
// cancelled request may never settle. `config` belongs to one request, so its batch shares one try.
export async function cachedToken(cache, config, now, lifeMs, mint) {
  const hit = cache.get(config.id);
  if (hit && now - hit.at < lifeMs) return hit.value;
  config.pending ??= mint();
  const value = await config.pending;
  cache.set(config.id, { at: now, value });
  return value;
}
