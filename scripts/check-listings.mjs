#!/usr/bin/env node
// Fails if a store text is missing or longer than the console allows.
//   node scripts/check-listings.mjs [--table]
import { load, problems, limits } from "./lib/listings.mjs";

const all = load();
if (process.argv.includes("--table"))
  for (const app of all) console.log(app.dir.padEnd(14), limits.map(([s, f, max, n]) => `${s[0]}.${f} ${n(app[s][f])}/${max}`).join("  "));
const bad = problems(all);
for (const line of bad) console.error(line);
console.log(bad.length ? `${bad.length} problem(s)` : `OK: ${all.length} apps, ${limits.length} limited fields each`);
process.exitCode = bad.length || !all.length ? 1 : 0;
