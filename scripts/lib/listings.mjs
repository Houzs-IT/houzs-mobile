// Reads docs/store-listings.md and docs/store-forms.md: the only source of the store texts.
import { readFileSync } from "node:fs";

export const root = new URL("../../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

/** app folder -> display name and package, from apps.tsv */
export const apps = read("apps.tsv").trim().split("\n").map((l) => {
  const [dir, id, name] = l.split("\t");
  return { dir, id, name };
});

/** Apps that may not go to a store yet, and why. Take a line out only when docs/store-forms.md says it is done. */
export const notReady = {
  "houzs-venture": "no demo copy with invented data, so no review sign-in, and the other points under \"Houzs Venture: before it can be submitted\" in docs/store-forms.md",
};

/** "## Title" sections of a markdown text, by title. */
function sections(md, level = "##") {
  const out = {};
  for (const part of md.split(new RegExp(`^${level} `, "m")).slice(1)) {
    const at = part.indexOf("\n");
    out[part.slice(0, at).trim()] = part.slice(at + 1);
  }
  return out;
}

const bullet = (s, key) => (s.match(new RegExp(`^- ${key}:[ \\t]*(.*)$`, "m"))?.[1] ?? "").trim();
const block = (s, after) => {
  const at = s.indexOf(after);
  return at < 0 ? "" : (s.slice(at).match(/```text\n([\s\S]*?)\n```/)?.[1] ?? "");
};
const dot = (s) => s.replace(/\.$/, "");

/** Rows of the first markdown table of a section, as arrays of cells. */
function table(s) {
  const lines = s.split("\n");
  const start = lines.findIndex((l) => l.startsWith("|"));
  const rows = [];
  for (let i = start; i >= 0 && lines[i]?.startsWith("|"); i++)
    rows.push(lines[i].slice(1, lines[i].lastIndexOf("|")).split("|").map((c) => c.trim()));
  return rows.filter((r) => !/^-+$/.test(r[0]));
}

/** The column of one app in a table headed by app names, as [row label, value] pairs. */
function column(s, name) {
  const [head, ...rows] = table(s);
  const i = head.indexOf(name);
  if (i < 0) return [];
  return rows.map((r) => [r[0], r[i]]);
}

export function load(listingsMd = read("docs/store-listings.md"), formsMd = read("docs/store-forms.md")) {
  const listings = sections(listingsMd);
  const forms = sections(formsMd);
  const same = listings["Same for every app"] ?? "";
  const common = {
    primaryCategory: dot(same.match(/Apple primary category: ([^.]+)\./)?.[1] ?? ""),
    secondaryCategory: dot(same.match(/Secondary: ([^.]+)\./)?.[1] ?? ""),
    googleCategory: dot(same.match(/Google category: ([^.]+)\./)?.[1] ?? ""),
    email: dot(same.match(/Contact email: (\S+)/)?.[1] ?? ""),
    supportUrl: same.match(/Support URL: (https:\/\/\S+)/)?.[1] ?? "",
  };
  const notes = sections(forms["Notes for the reviewer (Apple)"] ?? "", "###");
  const access = Object.fromEntries(table(forms["App access (Google)"] ?? "").slice(1));
  const ratings = table(forms["Apple: age rating questionnaire"] ?? "").slice(1);

  return apps.map((app) => {
    const s = listings[app.name] ?? "";
    const description = block(s, "Apple description:");
    let full = s.match(/^Google full description:[ \t]*(.*)$/m)?.[1]?.trim() ?? "";
    if (/^the Apple description above\.?$/.test(full)) full = description;
    else if (!full) full = block(s, "Google full description:");
    const marketing = bullet(s, "Marketing URL");
    /** "Yes for A, B; No for C" -> this app's answer. */
    const yes = (question) => {
      const cell = ratings.find((r) => r[0].startsWith(question))?.[1] ?? "";
      const names = (part) => (cell.match(new RegExp(`${part} for ([^;(]+)`))?.[1] ?? "").split(/,| and /).map((n) => n.trim());
      if (names("Yes").includes(app.name)) return true;
      if (names("No").includes(app.name)) return false;
      return null;
    };
    return {
      ...app,
      ...common,
      apple: {
        name: bullet(s, "Name"),
        subtitle: bullet(s, "Subtitle"),
        promo: bullet(s, "Promotional text"),
        keywords: bullet(s, "Keywords"),
        description,
        reviewNote: block(notes[app.name] ?? "", "```text"),
      },
      google: { name: bullet(s, "Name"), short: s.match(/^Google short description:[ \t]*(.*)$/m)?.[1]?.trim() ?? "", full },
      marketingUrl: marketing.startsWith("https://") ? marketing : "",
      copyright: bullet(s, "Copyright"),
      privacyUrl: bullet(s, "Privacy policy URL"),
      appAccess: access[app.name] ?? "",
      messaging: yes("Messaging and chat"),
      sharedLocation: yes("Shared location"),
      appPrivacy: column(forms["Apple: App Privacy"] ?? "", app.name),
      dataSafety: column(forms["Google Play: Data safety"] ?? "", app.name),
      contentRating: column(forms["Google Play: content rating"] ?? "", app.name),
      dataDetail: table(forms[`Google Play: every data type, ${app.name}`] ?? "").slice(1),
    };
  });
}

export const chars = (s) => [...s].length;
export const bytes = (s) => Buffer.byteLength(s, "utf8");

/** [store, field, limit, how it is counted, required] */
export const limits = [
  ["apple", "name", 30, chars],
  ["apple", "subtitle", 30, chars],
  ["apple", "promo", 170, chars],
  ["apple", "keywords", 100, bytes],
  ["apple", "description", 4000, chars],
  ["apple", "reviewNote", 4000, bytes],
  ["google", "name", 30, chars],
  ["google", "short", 80, chars],
  ["google", "full", 4000, chars],
];

export function problems(all) {
  const out = [];
  for (const app of all) {
    for (const [store, field, max, count] of limits) {
      const value = app[store][field];
      if (!value) out.push(`${app.dir}: ${store} ${field} is missing`);
      else if (count(value) > max) out.push(`${app.dir}: ${store} ${field} is ${count(value)} ${count === bytes ? "bytes" : "characters"}, limit ${max}`);
    }
    for (const field of ["copyright", "privacyUrl", "supportUrl", "email", "appAccess", "primaryCategory", "secondaryCategory", "googleCategory"])
      if (!app[field]) out.push(`${app.dir}: ${field} is missing`);
    for (const field of ["messaging", "sharedLocation"]) if (app[field] === null) out.push(`${app.dir}: age rating answer "${field}" is missing`);
    if (chars(app.appAccess) > 500) out.push(`${app.dir}: appAccess is ${chars(app.appAccess)} characters, limit 500`);
    for (const field of ["appPrivacy", "dataSafety", "contentRating"]) if (!app[field].length) out.push(`${app.dir}: ${field} column is missing`);
  }
  return out;
}

/** The blank in a review note where the sample QR picture is named. */
export const fillQr = (note, file) => (file ? note.replace(/_{6,}/, file) : note);
