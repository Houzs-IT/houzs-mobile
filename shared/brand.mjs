// The colours each app's own system uses, on a light and on a dark phone: [button, its words, the
// pale ring or square behind a picture, links and pictures on the page]. The unlock screen, the
// first-launch notice, the offline page and the other screens of the shell use them.
// ci/lock.test.mjs checks that they can be read.
export const COLORS = {
  "hookka-worker": { light: ["#6b5c32", "#ffffff", "#f2ecdd", "#6b5c32"], dark: ["#c9a961", "#16140f", "#2d281b", "#c9a961"] },
  "hookka-erp": { light: ["#6b5c32", "#ffffff", "#f2ecdd", "#6b5c32"], dark: ["#c9a961", "#16140f", "#2d281b", "#c9a961"] },
  "houzs-erp": { light: ["#16695f", "#ffffff", "#e2f0ed", "#16695f"], dark: ["#1d7f73", "#ffffff", "#17302d", "#4db6a8"] },
  "conts-erp": { light: ["#87612a", "#ffffff", "#f5ecdf", "#87612a"], dark: ["#c8a46a", "#141413", "#2e281d", "#c8a46a"] },
  "houzs-hr": { light: ["#6e56c0", "#ffffff", "#ece8f9", "#6e56c0"], dark: ["#7a63c9", "#ffffff", "#282440", "#a897ec"] },
  connects: { light: ["#1e6f80", "#ffffff", "#e0f0f3", "#1e6f80"], dark: ["#2b93a8", "#0b1020", "#142c33", "#3ba6bc"] },
};

/** The same as CSS variables: --fill, --on, --pale and --link. */
export const cssColors = (app, look) => ["fill", "on", "pale", "link"].map((name, i) => `--${name}:${COLORS[app][look][i]}`).join(";");

/** The one marked line of the shared lock code, with this app's colours in it. */
export function withLockColors(source, app) {
  const { light, dark } = COLORS[app];
  const numbers = [...light, ...dark].map((c) => "0x" + c.slice(1)).join(", ");
  const slot = /(BRAND[^\n]*[{[])0x[^\n}\]]*([}\]];?)(?= \/\/ sync)/;
  if (!slot.test(source)) throw new Error("no place for the app's colours");
  return source.replace(slot, (_, before, after) => before + numbers + after);
}
