#!/usr/bin/env node
// Fills in App Store Connect for app records that already exist. UNTESTED against Apple: written from
// Apple's documentation (read 29 December 2026) and tested only against a local fake server.
//
//   ASC_KEY_FILE=~/.appstoreconnect/private_keys/AuthKey_XXXXXXXXXX.p8 ASC_KEY_ID=XXXXXXXXXX ASC_ISSUER_ID=... \
//   node scripts/apple-metadata.mjs <app folder ...|all> [--apply] [--pictures <folder>]
//
// Review contact (not in the docs, so from the environment): REVIEW_FIRST_NAME, REVIEW_LAST_NAME,
// REVIEW_PHONE (with +60), REVIEW_EMAIL (default: the contact email in docs/store-listings.md).
//
// Without --apply it only reads. It never submits for review and never sends a reviewer sign-in.
// Safe to run again: it changes what differs and reuses the pictures already uploaded.
import { readFileSync } from "node:fs";
import { createHash, createPrivateKey, sign } from "node:crypto";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { load, problems, fillQr, notReady, bytes, root } from "./lib/listings.mjs";
import { appleSets, checkSet, pngs, defaultDir } from "./lib/pictures.mjs";

const APPLE = "https://api.appstoreconnect.apple.com";
const EDITABLE = ["PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY"];
const b64 = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
const rel = (type, id) => ({ data: { type, id } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The App Store Connect API. In a plan (apply off) anything but GET is refused here, whatever the caller does. */
export function client({ base = APPLE, keyPem, keyId, issuerId, apply }) {
  const local = /^http:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(base);
  if (base !== APPLE && !local) throw new Error("ASC_BASE_URL may only be a local test server");
  const key = createPrivateKey(keyPem);
  let token = "", until = 0;
  const jwt = () => {
    const now = Math.floor(Date.now() / 1000);
    if (now > until - 60) {
      until = now + 15 * 60;
      const head = `${b64({ alg: "ES256", kid: keyId, typ: "JWT" })}.${b64({ iss: issuerId, iat: now, exp: until, aud: "appstoreconnect-v1" })}`;
      token = `${head}.${sign("sha256", Buffer.from(head), { key, dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
    }
    return token;
  };

  async function call(method, path, body, { missingOk = false } = {}) {
    if (method !== "GET" && !apply) throw new Error(`plan mode sends no ${method}`);
    const url = new URL(path, base);
    if (url.origin !== new URL(base).origin) throw new Error(`refusing to send the token to ${url.origin}`);
    for (let attempt = 1; ; attempt++) {
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${jwt()}`, ...(body && { "Content-Type": "application/json" }) },
        body: body && JSON.stringify(body),
      });
      if ((res.status === 429 || (res.status >= 500 && method === "GET")) && attempt < 5) {
        await sleep(local ? 5 : 3000 * attempt);
        continue;
      }
      const textBody = await res.text();
      if (res.status === 404 && missingOk) return null;
      if (!res.ok) {
        let detail = textBody.slice(0, 300);
        try {
          detail = JSON.parse(textBody).errors.map((e) => `${e.code}: ${e.detail}${e.source?.pointer ? ` (${e.source.pointer})` : ""}`).join("; ");
        } catch {}
        throw new Error(`${method} ${url.pathname} -> ${res.status} ${detail}`);
      }
      return textBody ? JSON.parse(textBody) : null;
    }
  }

  return {
    local,
    apply,
    get: (path, opts) => call("GET", path, undefined, opts),
    post: (path, data, included) => call("POST", path, { data, ...(included && { included }) }),
    patch: (path, data) => call("PATCH", path, { data }),
    del: (path) => call("DELETE", path),
    /** Every page of a list. */
    async all(path) {
      const out = { data: [], included: [] };
      for (let next = path; next; ) {
        const page = await call("GET", next);
        out.data.push(...page.data);
        out.included.push(...(page.included ?? []));
        next = page.links?.next;
      }
      return out;
    },
  };
}

/** Upload addresses come with their own permission; the API token is never sent to them. */
async function putParts(api, operations, file) {
  for (const op of operations) {
    const url = new URL(op.url);
    if (url.protocol !== "https:" && !api.local) throw new Error(`upload address is not https: ${url.origin}`);
    const res = await fetch(url, {
      method: op.method,
      headers: Object.fromEntries((op.requestHeaders ?? []).map((h) => [h.name, h.value])),
      body: file.subarray(op.offset, op.offset + op.length),
    });
    if (!res.ok) throw new Error(`upload part failed with ${res.status}`);
  }
}

const differs = (want, have = {}) => Object.fromEntries(Object.entries(want).filter(([k, v]) => (have[k] ?? null) !== v));

export async function fill(api, app, { pictures, contact, versionString, log = console.log }) {
  const failures = [], manual = [];
  const say = (what) => log(`  ${api.apply ? "" : "[plan] "}${what}`);
  const step = async (name, run) => {
    try {
      await run();
    } catch (e) {
      failures.push(`${name}: ${e.message}`);
      log(`  FAILED ${name}: ${e.message}`);
    }
  };
  /** PATCH only the attributes that are not already so. */
  const set = async (label, path, type, resource, want) => {
    const change = differs(want, resource.attributes);
    if (!Object.keys(change).length) return say(`same: ${label}`);
    say(`${api.apply ? "set" : "would set"}: ${label} (${Object.keys(change).join(", ")})`);
    if (api.apply) await api.patch(path, { type, id: resource.id, attributes: change });
  };
  const create = async (label, path, data, included) => {
    say(`${api.apply ? "create" : "would create"}: ${label}`);
    return api.apply ? (await api.post(path, data, included)).data : null;
  };

  log(`${app.name} (${app.id})`);
  const found = (await api.all(`/v1/apps?filter[bundleId]=${app.id}&limit=200`)).data.find((a) => a.attributes.bundleId === app.id);
  if (!found) {
    failures.push(`no app record with bundle id ${app.id}: create it in App Store Connect first (Apps > + > New App)`);
    log(`  FAILED ${failures[0]}`);
    return { failures, manual };
  }
  const appId = found.id;
  const locale = found.attributes.primaryLocale;
  if (!locale?.startsWith("en")) {
    failures.push(`the app's primary language is ${locale}; the store texts are English, so set it to English first`);
    log(`  FAILED ${failures[0]}`);
    return { failures, manual };
  }

  await step("content rights", () => set("content rights", `/v1/apps/${appId}`, "apps", found, { contentRightsDeclaration: "DOES_NOT_USE_THIRD_PARTY_CONTENT" }));

  await step("app information", async () => {
    const infos = (await api.all(`/v1/apps/${appId}/appInfos`)).data;
    const info = infos.find((i) => EDITABLE.includes(i.attributes.state ?? i.attributes.appStoreState));
    if (!info) throw new Error("no editable app information (is a version already in review or on sale?)");

    await step("categories", async () => {
      const current = async (which) => (await api.get(`/v1/appInfos/${info.id}/${which}`, { missingOk: true }))?.data?.id;
      const want = { primaryCategory: app.primaryCategory.toUpperCase(), secondaryCategory: app.secondaryCategory.toUpperCase() };
      const change = {};
      for (const [which, id] of Object.entries(want)) if ((await current(which)) !== id) change[which] = rel("appCategories", id);
      if (!Object.keys(change).length) return say("same: categories");
      say(`${api.apply ? "set" : "would set"}: categories ${want.primaryCategory}, ${want.secondaryCategory}`);
      if (api.apply) await api.patch(`/v1/appInfos/${info.id}`, { type: "appInfos", id: info.id, relationships: change });
    });

    await step("name, subtitle, privacy policy", async () => {
      const want = { name: app.apple.name, subtitle: app.apple.subtitle, privacyPolicyUrl: app.privacyUrl };
      const have = (await api.all(`/v1/appInfos/${info.id}/appInfoLocalizations`)).data.find((l) => l.attributes.locale === locale);
      if (have) return set("name, subtitle, privacy policy", `/v1/appInfoLocalizations/${have.id}`, "appInfoLocalizations", have, want);
      await create(`name, subtitle, privacy policy (${locale})`, "/v1/appInfoLocalizations", { type: "appInfoLocalizations", attributes: { locale, ...want }, relationships: { appInfo: rel("appInfos", info.id) } });
    });

    await step("age rating", async () => {
      const declaration = (await api.get(`/v1/appInfos/${info.id}/ageRatingDeclaration`)).data;
      const no = ["parentalControls", "ageAssurance", "unrestrictedWebAccess", "userGeneratedContent", "socialMedia", "advertising", "healthOrWellnessTopics", "gambling", "lootBox", "datingAndRelationships"];
      const none = ["alcoholTobaccoOrDrugUseOrReferences", "contests", "gamblingSimulated", "gunsOrOtherWeapons", "medicalOrTreatmentInformation", "profanityOrCrudeHumor", "sexualContentGraphicAndNudity", "sexualContentOrNudity", "horrorOrFearThemes", "matureOrSuggestiveThemes", "violenceCartoonOrFantasy", "violenceRealisticProlongedGraphicOrSadistic", "violenceRealistic"];
      await set("age rating", `/v1/ageRatingDeclarations/${declaration.id}`, "ageRatingDeclarations", declaration, {
        ...Object.fromEntries(no.map((k) => [k, false])),
        ...Object.fromEntries(none.map((k) => [k, "NONE"])),
        messagingAndChat: app.messaging,
        sharedLocation: app.sharedLocation,
      });
    });
  });

  await step("version", async () => {
    const versions = (await api.all(`/v1/apps/${appId}/appStoreVersions?filter[platform]=IOS&limit=50`)).data;
    let version = versions.find((v) => EDITABLE.includes(v.attributes.appVersionState ?? v.attributes.appStoreState));
    const want = { versionString, copyright: app.copyright, releaseType: "MANUAL" };
    if (version) await set("version number, copyright, manual release", `/v1/appStoreVersions/${version.id}`, "appStoreVersions", version, want);
    else if (versions.length) throw new Error("there is a version but none can be edited (in review or on sale)");
    else version = await create(`version ${versionString}, manual release`, "/v1/appStoreVersions", { type: "appStoreVersions", attributes: { platform: "IOS", ...want }, relationships: { app: rel("apps", appId) } });

    const qr = pngs(join(pictures, app.dir, "qr"))[0];
    const note = fillQr(app.apple.reviewNote, qr && basename(qr));
    let localization = version && (await api.all(`/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations?limit=50`)).data.find((l) => l.attributes.locale === locale);

    await step("description, keywords, links", async () => {
      const text = { description: app.apple.description, keywords: app.apple.keywords, promotionalText: app.apple.promo, supportUrl: app.supportUrl, ...(app.marketingUrl && { marketingUrl: app.marketingUrl }) };
      if (localization) return set("description, keywords, promotional text, links", `/v1/appStoreVersionLocalizations/${localization.id}`, "appStoreVersionLocalizations", localization, text);
      localization = await create(`description, keywords, promotional text, links (${locale})`, "/v1/appStoreVersionLocalizations", { type: "appStoreVersionLocalizations", attributes: { locale, ...text }, relationships: { appStoreVersion: rel("appStoreVersions", version?.id) } });
    });

    await step("review contact and notes", async () => {
      if (/_{6,}/.test(note) || bytes(note) > 4000) throw new Error("the review note still has a blank for the QR picture, or is over 4000 bytes");
      // Never demoAccountName, demoAccountPassword or demoAccountRequired: the owner types the sign-in.
      const want = { notes: note, ...contact };
      const detail = version && (await api.get(`/v1/appStoreVersions/${version.id}/appStoreReviewDetail`, { missingOk: true }))?.data;
      if (detail) await set("review contact and notes", `/v1/appStoreReviewDetails/${detail.id}`, "appStoreReviewDetails", detail, want);
      else await create("review contact and notes", "/v1/appStoreReviewDetails", { type: "appStoreReviewDetails", attributes: want, relationships: { appStoreVersion: rel("appStoreVersions", version?.id) } });
      if (qr) manual.push(`App Review Information > Attachment: add ${basename(qr)} (the review note names it)`);
      if (note.includes("letter attached")) manual.push("App Review Information > Attachment: add the signed authorisation letter (the review note says it is attached)");
    });

    await step("screenshots", () => screenshots(api, app, appId, localization, { pictures, say }));
  });

  await step("price: free", async () => {
    const schedule = (await api.get(`/v1/apps/${appId}/appPriceSchedule`, { missingOk: true }))?.data;
    if (schedule) {
      const prices = await api.get(`/v1/appPriceSchedules/${schedule.id}/manualPrices?include=appPricePoint&limit=200`, { missingOk: true });
      const current = (prices?.data ?? []).filter((p) => !p.attributes?.endDate);
      const point = (p) => (prices.included ?? []).find((i) => i.type === "appPricePoints" && i.id === p.relationships?.appPricePoint?.data?.id);
      if (current.length && current.every((p) => Number(point(p)?.attributes.customerPrice) === 0)) return say("same: price is free");
      if (current.length) throw new Error("the app already has a price that is not free: change it in the console");
    }
    const free = (await api.all(`/v1/apps/${appId}/appPricePoints?filter[territory]=MYS&limit=200`)).data.find((p) => Number(p.attributes.customerPrice) === 0);
    if (!free) throw new Error("no free price point listed for Malaysia");
    await create("price schedule: free", "/v1/appPriceSchedules", { type: "appPriceSchedules", relationships: { app: rel("apps", appId), baseTerritory: rel("territories", "MYS"), manualPrices: { data: [{ type: "appPrices", id: "${free}" }] } } }, [
      { type: "appPrices", id: "${free}", attributes: { startDate: null }, relationships: { appPricePoint: rel("appPricePoints", free.id) } },
    ]);
  });

  await step("availability: Malaysia only", async () => {
    const availability = (await api.get(`/v1/apps/${appId}/appAvailabilityV2`, { missingOk: true }))?.data;
    if (!availability) {
      const territories = (await api.all("/v1/territories?limit=200")).data;
      if (!territories.some((t) => t.id === "MYS")) throw new Error("Malaysia is not in the list of territories");
      const key = (t) => "${" + t.id + "}";
      await create("availability: Malaysia only", "/v2/appAvailabilities", { type: "appAvailabilities", attributes: { availableInNewTerritories: false }, relationships: { app: rel("apps", appId), territoryAvailabilities: { data: territories.map((t) => ({ type: "territoryAvailabilities", id: key(t) })) } } },
        territories.map((t) => ({ type: "territoryAvailabilities", id: key(t), attributes: { available: t.id === "MYS" }, relationships: { territory: rel("territories", t.id) } })));
      return;
    }
    const rows = (await api.all(`/v2/appAvailabilities/${availability.id}/territoryAvailabilities?include=territory&limit=200`)).data;
    if (rows.some((r) => !r.relationships?.territory?.data?.id)) throw new Error("the list does not say which country each row is: set countries in the console");
    const wrong = rows.filter((r) => r.attributes.available !== (r.relationships.territory.data.id === "MYS"));
    if (availability.attributes.availableInNewTerritories) manual.push("Pricing and Availability: turn off availability in new countries");
    if (!wrong.length) return say("same: available in Malaysia only");
    say(`${api.apply ? "set" : "would set"}: Malaysia only (${wrong.length} countries to change)`);
    if (api.apply) for (const r of wrong) await api.patch(`/v1/territoryAvailabilities/${r.id}`, { type: "territoryAvailabilities", id: r.id, attributes: { available: r.relationships.territory.data.id === "MYS" } });
  });

  await step("export compliance", async () => {
    const build = (await api.get(`/v1/builds?filter[app]=${appId}&sort=-uploadedDate&limit=1`)).data[0];
    if (!build) return say("export compliance: no build yet (the Info.plist already answers it)");
    if (build.attributes.usesNonExemptEncryption === false) return say("same: export compliance (no non-exempt encryption)");
    if (build.attributes.usesNonExemptEncryption === true) throw new Error("the newest build says it uses non-exempt encryption: check it");
    await set("export compliance of the newest build", `/v1/builds/${build.id}`, "builds", build, { usesNonExemptEncryption: false });
  });

  if (!contact.contactFirstName || !contact.contactLastName || !contact.contactPhone) manual.push("Review contact name and phone: set REVIEW_FIRST_NAME, REVIEW_LAST_NAME, REVIEW_PHONE and run again, or type them in");
  manual.push(
    "App Review Information: type the reviewer sign-in (never sent by this script)",
    "App Privacy: tick the answers in 14-app-privacy.txt and publish (no API for it in Apple's documentation)",
    "Pricing and Availability: clear \"Make this app available\" for Apple silicon Mac and Apple Vision Pro (no API field found)",
    "Version page: choose the build, then submit for review yourself",
    "Business > Trader status (European Union), once for the account",
  );
  return { failures, manual };
}

/** The asset library: upload each picture once, place it, put each group in order. */
async function screenshots(api, app, appId, localization, { pictures, say }) {
  const sets = appleSets.map((s) => ({ ...s, ...checkSet(pictures, app.dir, s) }));
  const bad = sets.flatMap((s) => s.bad);
  if (bad.length) throw new Error(bad.join("; "));

  // Apple's catalogue says which placement group each size goes into; nothing is typed here.
  const ref = (await api.get("/v1/appAssetLibraryRefData?filter[features]=APP_STORE_VERSIONS")).data.map((d) => d.attributes);
  const of = (k) => ref.flatMap((a) => a[k] ?? []);
  const mappings = of("placementTypes").filter((t) => t.placementTypeId === "APP_SCREENSHOT").flatMap((t) => t.specMappings);
  const limits = of("features").filter((f) => f.featureId === "APP_STORE_VERSIONS").flatMap((f) => f.placementPolicies).filter((p) => p.placementType === "APP_SCREENSHOT").flatMap((p) => p.groupLimits);
  const groups = new Map();
  const unplaced = [];
  for (const s of sets) {
    const specs = of("imageSpecs")
      .filter((i) => i.compatiblePlacementTypes.includes("APP_SCREENSHOT") && i.dimensions.minWidth <= s.width && s.width <= i.dimensions.maxWidth && i.dimensions.minHeight <= s.height && s.height <= i.dimensions.maxHeight)
      .map((i) => i.specId);
    const profile = of("placementProfileGroups").find(
      (p) => p.displayClassId === s.displayClass && [s.platform, "ANY"].includes(p.platform) && mappings.some((m) => m.placementGroupId === p.placementProfileGroupId && m.specs.some((id) => specs.includes(id))),
    );
    if (!profile) {
      unplaced.push(`${s.folder} (${s.width}x${s.height}, ${s.displayClass})`);
      continue;
    }
    const group = profile.placementProfileGroupId;
    groups.set(group, [...(groups.get(group) ?? []), ...s.files.map((path) => ({ path, folder: s.folder }))]);
  }

  const library = (await api.get(`/v1/apps/${appId}/assetLibrary`)).data;
  const known = (await api.all(`/v1/appAssetLibraries/${library.id}/images?filter[category]=APP_SCREENSHOTS_AND_PREVIEWS&limit=200`)).data;
  const placed = localization
    ? (await api.all(`/v1/appStoreVersionLocalizations/${localization.id}/placements?filter[placementType]=APP_SCREENSHOT&sort=placementGroupPosition&include=image&limit=200`)).data
    : [];

  for (const [group, files] of groups) {
    const max = limits.find((l) => l.groupIds.includes(group))?.maxCount;
    if (max && files.length > max) throw new Error(`${group} holds ${max} pictures and there are ${files.length}`);
    const wanted = [];
    for (const { path, folder } of files) {
      const file = readFileSync(path);
      // The name carries a fingerprint, so a changed picture is a new asset and an unchanged one is reused.
      const referenceName = `${app.dir}/${folder}/${basename(path)}#${createHash("md5").update(file).digest("hex").slice(0, 10)}`;
      let image = known.find((k) => k.attributes.referenceName === referenceName);
      if (image && ["AWAITING_UPLOAD", "FAILED"].includes(image.attributes.state)) {
        if (api.apply) await api.del(`/v1/appAssetLibraryImages/${image.id}`);
        image = null;
      }
      if (!image) {
        say(`${api.apply ? "upload" : "would upload"}: ${folder}/${basename(path)}`);
        if (api.apply) {
          image = (await api.post("/v1/appAssetLibraryImages", { type: "appAssetLibraryImages", attributes: { fileName: basename(path), fileSize: file.length, category: "APP_SCREENSHOTS_AND_PREVIEWS", referenceName }, relationships: { assetLibrary: rel("appAssetLibraries", library.id) } })).data;
          await putParts(api, image.attributes.uploadOperations, file);
          await api.patch(`/v1/appAssetLibraryImages/${image.id}`, { type: "appAssetLibraryImages", id: image.id, attributes: { uploaded: true } });
          await processed(api, image.id, basename(path));
        }
      }
      wanted.push({ id: image?.id, referenceName });
    }

    const here = placed.filter((p) => p.attributes.placementGroup === group);
    const imageOf = (p) => p.relationships?.image?.data?.id;
    const nameOf = (p) => known.find((k) => k.id === imageOf(p))?.attributes.referenceName ?? "";
    // Only pictures this script put there are taken down; anything added by hand stays.
    const stale = here.filter((p) => nameOf(p).startsWith(`${app.dir}/`) && !wanted.some((w) => w.id === imageOf(p)));
    for (const p of stale) {
      say(`${api.apply ? "remove" : "would remove"}: old picture ${nameOf(p)} from ${group}`);
      if (api.apply) await api.del(`/v1/appAssetLibraryPlacements/${p.id}`);
    }
    const kept = here.filter((p) => !stale.includes(p));
    const missing = wanted.filter((w) => !kept.some((p) => w.id && imageOf(p) === w.id));
    const others = kept.filter((p) => !wanted.some((w) => w.id === imageOf(p)));
    if (others.length) say(`note: ${group} also has ${others.length} picture(s) this script did not add`);
    const ids = new Map(kept.map((p) => [imageOf(p), p.id]));
    if (missing.length) say(`${api.apply ? "place" : "would place"}: ${missing.length} picture(s) in ${group}`);
    if (!api.apply) continue;
    if (!localization) throw new Error("there is no version text to put the pictures on");
    for (const w of missing) {
      const made = (await api.post("/v1/appAssetLibraryPlacements", { type: "appAssetLibraryPlacements", attributes: { placementType: "APP_SCREENSHOT", placementGroup: group }, relationships: { image: rel("appAssetLibraryImages", w.id), appStoreVersionLocalization: rel("appStoreVersionLocalizations", localization.id) } })).data;
      ids.set(w.id, made.id);
    }
    const order = [...wanted.map((w) => ids.get(w.id)), ...others.map((p) => p.id)];
    const now = [...kept.map((p) => p.id), ...missing.map((w) => ids.get(w.id))];
    if (order.join() === now.join()) {
      if (!missing.length) say(`same: ${wanted.length} pictures in ${group}`);
      continue;
    }
    say(`order: ${group}`);
    await api.post("/v1/appAssetLibraryPlacementOrderingRequests", { type: "appAssetLibraryPlacementOrderingRequests", attributes: { placementGroup: group }, relationships: { appStoreVersionLocalization: rel("appStoreVersionLocalizations", localization.id), orderedPlacements: { data: order.map((id) => ({ type: "appAssetLibraryPlacements", id })) } } });
  }
  if (unplaced.length) throw new Error(`Apple's catalogue has no screenshot place for ${unplaced.join(", ")}: upload these in the console`);
}

async function processed(api, id, name) {
  for (let i = 0; i < 60; i++) {
    const { state, stateDetails } = (await api.get(`/v1/appAssetLibraryImages/${id}`)).data.attributes;
    if (state === "FAILED") throw new Error(`Apple could not process ${name}: ${JSON.stringify(stateDetails)}`);
    if (!["AWAITING_UPLOAD", "UPLOAD_COMPLETE"].includes(state)) return;
    await sleep(api.local ? 5 : 3000);
  }
  throw new Error(`Apple is still processing ${name}: run again later`);
}

/** MARKETING_VERSION of the iPhone project: the version record must match the build. */
const versionOf = (dir) => readFileSync(new URL(`apps/${dir}/ios/App/App.xcodeproj/project.pbxproj`, root), "utf8").match(/MARKETING_VERSION = ([^;]+);/)[1];

export async function main(argv, env = process.env, log = console.log) {
  const args = [...argv];
  const at = args.indexOf("--pictures");
  const pictures = at < 0 ? defaultDir : args.splice(at, 2)[1];
  const apply = args.includes("--apply");
  const names = args.filter((a) => a !== "--apply");
  const all = load();
  const chosen = names.includes("all") ? all.filter((a) => !notReady[a.dir]) : names.map((n) => all.find((a) => a.dir === n));
  const missing = ["ASC_KEY_FILE", "ASC_KEY_ID", "ASC_ISSUER_ID"].filter((k) => !env[k]);
  if (!chosen.length || chosen.includes(undefined) || !pictures || missing.length) {
    log(`usage: node scripts/apple-metadata.mjs <${all.map((a) => a.dir).join("|")}|all> [--apply] [--pictures <folder>]`);
    if (missing.length) log(`not set: ${missing.join(", ")}`);
    return 2;
  }
  const early = chosen.filter((a) => notReady[a.dir]);
  if (early.length) {
    for (const a of early) log(`${a.dir} may not go to a store yet: ${notReady[a.dir]}`);
    return 1;
  }
  const bad = problems(chosen);
  if (bad.length) {
    log(bad.join("\n"));
    return 1;
  }
  const api = client({ base: env.ASC_BASE_URL, keyPem: readFileSync(env.ASC_KEY_FILE, "utf8"), keyId: env.ASC_KEY_ID, issuerId: env.ASC_ISSUER_ID, apply });
  log(apply ? "APPLY: writing to App Store Connect. Nothing is submitted for review." : "PLAN: reading only. Add --apply to write.");
  let failed = 0;
  for (const app of chosen) {
    const contact = Object.fromEntries(
      Object.entries({ contactFirstName: env.REVIEW_FIRST_NAME, contactLastName: env.REVIEW_LAST_NAME, contactPhone: env.REVIEW_PHONE, contactEmail: env.REVIEW_EMAIL || app.email }).filter(([, v]) => v),
    );
    let result;
    try {
      result = await fill(api, app, { pictures, contact, versionString: versionOf(app.dir), log });
    } catch (e) {
      result = { failures: [e.message], manual: [] };
      log(`  FAILED ${e.message}`);
    }
    failed += result.failures.length;
    if (result.manual.length) log(`  Still by hand:\n${result.manual.map((m) => `   - ${m}`).join("\n")}`);
  }
  log(failed ? `${failed} step(s) failed` : apply ? "Done" : "Plan done, nothing was changed");
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await main(process.argv.slice(2));
