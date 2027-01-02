// The button of each app's unlock screen, in the colours its own system uses: [button, its text],
// on a light and on a dark phone. ci/lock.test.mjs checks that they can be read.
export const LOCK_COLORS = {
  "hookka-worker": { light: ["#6b5c32", "#ffffff"], dark: ["#c9a961", "#16140f"] },
  "hookka-erp": { light: ["#6b5c32", "#ffffff"], dark: ["#c9a961", "#16140f"] },
  "houzs-erp": { light: ["#16695f", "#ffffff"], dark: ["#1d7f73", "#ffffff"] },
  "conts-erp": { light: ["#87612a", "#ffffff"], dark: ["#c8a46a", "#141413"] },
  "houzs-hr": { light: ["#6e56c0", "#ffffff"], dark: ["#7a63c9", "#ffffff"] },
  connects: { light: ["#1e6f80", "#ffffff"], dark: ["#2b93a8", "#0b1020"] },
};

/** The one marked line of the shared lock code, with this app's colours in it. */
export function withLockColors(source, app) {
  const { light, dark } = LOCK_COLORS[app];
  const numbers = [...light, ...dark].map((c) => "0x" + c.slice(1)).join(", ");
  const slot = /(BRAND[^\n]*[{[])0x[^\n}\]]*([}\]];?)(?= \/\/ sync)/;
  if (!slot.test(source)) throw new Error("no place for the app's colours");
  return source.replace(slot, (_, before, after) => before + numbers + after);
}
