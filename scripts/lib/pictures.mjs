// The store pictures: which folders, what size each must be, and the checks. They live outside the repository.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const defaultDir = join(homedir(), "Desktop", "上架资料", "截图-新");

export const appleSets = [
  // Apple requires this size (or the older 6.5-inch one) from every iPhone app; the other iPhone sizes do not replace it.
  { folder: "iphone-large", width: 1320, height: 2868, displayClass: "IPHONE_DYNAMIC_ISLAND_LARGE_DISPLAY", platform: "IPHONE_APP_STORE" },
  { folder: "iphone", width: 1206, height: 2622, displayClass: "IPHONE_DYNAMIC_ISLAND_MEDIUM_DISPLAY", platform: "IPHONE_APP_STORE" },
  { folder: "iphone-duo-closed", width: 1398, height: 2034, displayClass: "IPHONE_DUO", platform: "IPHONE_APP_STORE" },
  { folder: "iphone-duo-open", width: 2007, height: 2853, displayClass: "IPHONE_DUO", platform: "IPHONE_APP_STORE" },
  { folder: "ipad", width: 2064, height: 2752, displayClass: "IPAD_13_DISPLAY", platform: "IPAD_APP_STORE" },
];
export const googleSets = [
  { folder: "android-phone", width: 1080, height: 1920, as: "phone-screenshots" },
  // Google asks for 9:16.
  { folder: "android-tablet-9x16", width: 1620, height: 2880, as: "tablet-screenshots-9x16" },
];
export const perFolder = 5;

/** Width, height and whether a PNG can be see-through (alpha channel or tRNS chunk). */
export function png(file) {
  const b = readFileSync(file);
  if (b.length < 33 || b.toString("latin1", 1, 4) !== "PNG") throw new Error(`${file} is not a PNG`);
  let alpha = b[25] === 4 || b[25] === 6;
  for (let at = 8; at + 8 <= b.length; at += 12 + b.readUInt32BE(at)) if (b.toString("latin1", at + 4, at + 8) === "tRNS") alpha = true;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), alpha };
}

/** PNG files of a folder in console order (the number at the end of the name). */
export const pngs = (dir) =>
  existsSync(dir)
    ? readdirSync(dir).filter((f) => f.endsWith(".png")).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).map((f) => join(dir, f))
    : [];

/** Files of one set, and what is wrong with them. */
export function checkSet(dir, app, set) {
  const files = pngs(join(dir, app, set.folder));
  const bad = [];
  if (files.length !== perFolder) bad.push(`${app}/${set.folder}: ${files.length} pictures, expected ${perFolder}`);
  for (const file of files) {
    const p = png(file);
    if (p.width !== set.width || p.height !== set.height) bad.push(`${file}: ${p.width}x${p.height}, expected ${set.width}x${set.height}`);
    if (p.alpha) bad.push(`${file}: has an alpha channel or transparency`);
  }
  return { files, bad };
}
