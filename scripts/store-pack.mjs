#!/usr/bin/env node
// One folder per app with a text file for each console field, and that app's pictures in console order.
//   node scripts/store-pack.mjs <output folder> [--pictures <folder>]
// Run again any time: it rewrites its own files and keeps the sign-in blanks if they were filled in.
import { mkdirSync, writeFileSync, copyFileSync, existsSync, rmSync } from "node:fs";
import { basename, join, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { load, problems, fillQr, notReady, root } from "./lib/listings.mjs";
import { appleSets, googleSets, checkSet, png, pngs, defaultDir } from "./lib/pictures.mjs";

const signIn = `The review sign-in. Type it only into the store console. This file is left blank on purpose.

User name: ______________
Password:  ______________
Second account, if the review note asks for one
User name: ______________
Password / PIN: ______________
`;

export function pack(out, pictures = defaultDir, all = load().filter((a) => !notReady[a.dir])) {
  const bad = problems(all);
  const assets = fileURLToPath(new URL("docs/assets/", root));
  const sets = new Map();
  for (const app of all) {
    for (const set of [...appleSets, ...googleSets]) {
      const r = checkSet(pictures, app.dir, set);
      sets.set(`${app.dir}/${set.folder}`, r.files);
      bad.push(...r.bad);
    }
    for (const [file, width, height, alphaAllowed] of [["icon-512.png", 512, 512, true], ["feature-graphic.png", 1024, 500, false]]) {
      const path = join(assets, app.dir, file);
      const p = existsSync(path) ? png(path) : null;
      if (!p || p.width !== width || p.height !== height || (p.alpha && !alphaAllowed)) bad.push(`${path}: missing, wrong size or see-through`);
    }
  }
  if (bad.length) throw new Error(bad.join("\n"));

  const text = (dir, files) => files.forEach(([name, value], i) => writeFileSync(join(dir, `${String(i + 1).padStart(2, "0")}-${name}.txt`), value ? `${value}\n` : ""));
  const copy = (files, dir, keepName) => {
    mkdirSync(dir, { recursive: true });
    for (const old of pngs(dir)) rmSync(old);
    files.forEach((f, i) => copyFileSync(f, join(dir, keepName ? basename(f) : `${i + 1}.png`)));
  };
  const blank = (path) => existsSync(path) || writeFileSync(path, signIn);
  const answers = (rows) => rows.map(([label, value]) => `${value === "yes" ? "[x]" : "[ ]"} ${label}`).join("\n");

  for (const app of all) {
    const apple = join(out, app.dir, "apple");
    const google = join(out, app.dir, "google");
    mkdirSync(apple, { recursive: true });
    mkdirSync(google, { recursive: true });
    const qr = pngs(join(pictures, app.dir, "qr"));
    if (qr.length) copy(qr, join(out, app.dir, "qr"), true);
    const note = fillQr(app.apple.reviewNote, qr[0] && basename(qr[0]));
    if (/_{6,}/.test(note)) throw new Error(`${app.dir}: the review note names a sample QR picture and there is none in ${join(pictures, app.dir, "qr")}`);
    if (Buffer.byteLength(note) > 4000) throw new Error(`${app.dir}: the review note is over 4000 bytes with the QR file name in it`);

    text(apple, [
      ["name", app.apple.name],
      ["subtitle", app.apple.subtitle],
      ["privacy-policy-url", app.privacyUrl],
      ["primary-category", app.primaryCategory],
      ["secondary-category", app.secondaryCategory],
      ["promotional-text", app.apple.promo],
      ["description", app.apple.description],
      ["keywords", app.apple.keywords],
      ["support-url", app.supportUrl],
      ["marketing-url", app.marketingUrl],
      ["copyright", app.copyright],
      ["review-notes", note],
      ["age-rating", `Messaging and chat: ${app.messaging ? "Yes" : "No"}\nShared location: ${app.sharedLocation ? "Yes" : "No"}\nEvery other question: No / None\nMade for Kids: not chosen\nContent rights: no third-party content`],
      ["app-privacy", `Data is collected, linked to the user, not used for tracking, purpose App Functionality (Product Interaction, where ticked: also Analytics).\n\n${answers(app.appPrivacy)}`],
      ["price-availability", "Price: Free\nCountries: Malaysia only\nRelease: manual\nApple silicon Mac and Apple Vision Pro: clear \"Make this app available\" on both"],
    ]);
    blank(join(apple, "sign-in.txt"));
    for (const set of appleSets) copy(sets.get(`${app.dir}/${set.folder}`), join(apple, "screenshots", set.folder));

    text(google, [
      ["app-name", app.google.name],
      ["short-description", app.google.short],
      ["full-description", app.google.full],
      ["category", app.googleCategory],
      ["contact-email", app.email],
      ["privacy-policy-url", app.privacyUrl],
      ["app-access-instructions", app.appAccess],
      ["data-safety", `Collected, encrypted in transit, not shared, deletion can be requested.\nPurposes: app functionality, account management. App interactions: app functionality, analytics. Diagnostics: also analytics, fraud prevention and security.\n\n${answers(app.dataSafety)}`],
      ["content-rating", app.contentRating.map(([question, answer]) => `${answer.padEnd(3)}  ${question}`).join("\n")],
      ...(app.dataDetail.length ? [["data-safety-detail", app.dataDetail.map(([type, collected, shared, ephemeral, need, why]) =>
        collected === "yes" ? `${type}\n  Collected: yes. Shared: ${shared}. Ephemeral: ${ephemeral}. ${need === "required" ? "Required" : "Optional"}. Purposes: ${why}.` : `${type}\n  Collected: no. Shared: no.`).join("\n")]] : []),
    ]);
    blank(join(google, "sign-in.txt"));
    for (const file of ["icon-512.png", "feature-graphic.png"]) copyFileSync(join(assets, app.dir, file), join(google, file));
    for (const set of googleSets) copy(sets.get(`${app.dir}/${set.folder}`), join(google, set.as));
  }
  return all.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--pictures");
  const pictures = at < 0 ? defaultDir : args.splice(at, 2)[1];
  const out = args[0];
  if (!out || !pictures) {
    console.error("usage: node scripts/store-pack.mjs <output folder> [--pictures <folder>]");
    process.exit(2);
  }
  const inside = relative(fileURLToPath(root), resolve(out));
  if (!inside.startsWith("..") && !isAbsolute(inside)) {
    console.error("The output folder must be outside the repository (the pictures do not go into it).");
    process.exit(2);
  }
  try {
    for (const [dir, why] of Object.entries(notReady)) console.log(`Left out ${dir}: ${why}`);
    console.log(`Wrote ${pack(out, pictures)} app folders to ${resolve(out)}`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
