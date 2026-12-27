// Which links to each system open its app, and what each web system has to serve for that.
// A list of what IS the app's, never of what is not: a page added to a site later opens in the
// browser until it is added here. `""` is the home page alone; "x" is /x and everything under it.
// Left out on purpose: pages for people outside the company (customers, guests booking a room,
// drivers and storekeepers holding a printed code) and pages an AI app opens in the browser to ask
// "Allow?" (/ai-connect), where the answer has to go back to that browser.
import { createHash } from "node:crypto";

const words = (s) => s.split(/\s+/).filter(Boolean);

export const PATHS = {
  "hookka-worker": ["worker"],
  "hookka-erp": ["", ...words(`m login forgot-password reset-password change-password invite setup-2fa
    accounting admin agents analytics announcements board-report bom cnc-templates consignment customers
    daily-report dashboard dashboard-b dashboard-experimental delivery delivery-returns delivery-test
    employees finance-dashboard forecast inventory invoices it-support kpi leads mail-center maintenance
    meetings notifications planning procurement production production-test products purchase-returns
    quality rd reports sales service-cases service-order service-orders settings suppliers warehouse`)],
  "houzs-erp": ["", ...words(`reset invite agents ai-connector ai-usage announcements assistant assr
    autocount-sync change-log fair-report-fill fleet-health hr it-support mail-center meetings my-cases
    my-requests notifications ocr overview pos-admin profile projects reports roles sales
    schedule-reconcile scm settings setup-invoice system-health team venture-portal-feed`)],
  "conts-erp": ["", ...words(`reset-password change-password account accounting beta channex communication
    engine field finance furniture hr my-claims notifications operations owner-b owners performance portal
    portfolio procurement projects properties reports reservations sales settings supply system transport
    worker`)],
  "houzs-hr": ["", ...words(`myhouzs ess clock login accept-invite account ai-connector announcements
    approvals assets attendance audit claims companies documents employees holidays hr-mail job-grades
    leave meetings offboarding offices onboarding org-chart organization overtime payroll-runs performance
    recruitment reminders shifts staff-updates timesheets training users`)],
  connects: ["", ...words(`login ai-actions automations broadcast campaigns contacts dashboard
    drip-campaigns inbox internal it-support logs no-access payments settings`)],
};

// SHA-256 of the certificate the release APKs are signed with (public; read from the published
// v1.0.2 APKs with `apksigner verify --print-certs`, which needs no password).
export const UPLOAD_CERT =
  "E5:DF:E7:3B:29:37:20:FD:BC:5F:93:0B:E6:F1:12:4A:8A:00:C5:97:01:90:E4:56:B9:C4:32:C3:59:A8:3B:6E";
export const PLAY_CERT = "PLAY_APP_SIGNING_SHA256_FROM_PLAY_CONSOLE";
export const TEAM = "APPLE_TEAM_ID";

export function linksFor(app, server) {
  const paths = PATHS[app];
  if (!paths) throw new Error("no link paths for " + app);
  return { host: new URL(server).hostname, paths };
}

const BEGIN = "            <!-- links:begin (written by shared/sync.mjs) -->\n";
const END = "            <!-- links:end -->\n";

/** The manifest with this app's link filter inside its activity. */
export function manifestWith(manifest, { host, paths }) {
  const data = paths.flatMap((p) => (p ? [`android:path="/${p}"`, `android:pathPrefix="/${p}/"`] : ['android:path="/"']));
  const filter = BEGIN +
    '            <intent-filter android:autoVerify="true">\n' +
    '                <action android:name="android.intent.action.VIEW" />\n' +
    '                <category android:name="android.intent.category.DEFAULT" />\n' +
    '                <category android:name="android.intent.category.BROWSABLE" />\n' +
    `                <data android:scheme="https" android:host="${host}" />\n` +
    data.map((d) => `                <data ${d} />\n`).join("") +
    "            </intent-filter>\n" + END;
  const from = manifest.indexOf(BEGIN);
  if (from >= 0) return manifest.slice(0, from) + filter + manifest.slice(manifest.indexOf(END) + END.length);
  const at = manifest.indexOf("        </activity>");
  if (at < 0) throw new Error("no activity in the manifest");
  return manifest.slice(0, at) + filter + manifest.slice(at);
}

export function entitlements({ host }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>com.apple.developer.associated-domains</key>
	<array>
		<string>applinks:${host}</string>
	</array>
</dict>
</plist>
`;
}

const json = (v) => JSON.stringify(v, null, 2) + "\n";

/** The two files one web host has to serve under /.well-known/, for all the apps on that host. */
export function associationFiles(apps) {
  return {
    "assetlinks.json": json(apps.map((a) => ({
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: a.id, sha256_cert_fingerprints: [UPLOAD_CERT, PLAY_CERT] },
    }))),
    "apple-app-site-association": json({
      applinks: {
        details: apps.map((a) => ({
          appIDs: [`${TEAM}.${a.id}`],
          components: a.paths.flatMap((p) => (p ? [{ "/": `/${p}` }, { "/": `/${p}/*` }] : [{ "/": "/" }])),
        })),
      },
    }),
  };
}
