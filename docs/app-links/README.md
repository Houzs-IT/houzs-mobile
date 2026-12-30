# Links that open the apps

`<host>/.well-known/` holds the two files each web system has to serve, written by
`node shared/sync.mjs` from `shared/links.mjs`. **Nothing serves them yet.** Until a system does,
a tapped link opens in the browser, as before.

| host | web system | apps |
|---|---|---|
| erp.hookka.com | Hookka ERP | Hookka Worker (`/worker`), Hookka ERP (the rest of the list) |
| erp.houzscentury.com | Houzs ERP | Houzs ERP |
| erp.theconts.com | The Conts ERP | The Conts ERP |
| hrms.houzscentury.com | Houzs HRMS | Houzs HR |
| chat.houzscentury.com | Houzs Connect | Connects |

Each file is served at `https://<host>/.well-known/<name>`, with status 200, `Content-Type:
application/json`, no redirect and no sign-in. `apple-app-site-association` has no extension. These
sites answer unknown addresses with their own start page, so check that the answer is the JSON.

Two values are missing and have to be filled in **in `shared/links.mjs`** before the files are served:

- `PLAY_APP_SIGNING_SHA256_FROM_PLAY_CONSOLE`: Google Play signs what people download with its own
  key. Its SHA-256 is in Play Console, the app, App integrity, App signing. It can differ per app;
  if it does, give each app its own. The fingerprint already there is the company's upload key,
  which covers an APK installed by hand.
- `APPLE_TEAM_ID`: does not exist yet. The App IDs also need the Associated Domains capability.

The list of paths is what opens in an app. A page added to a site later opens in the browser until it
is added to `shared/links.mjs`. Left out on purpose: customer, guest, supplier and driver pages, pages
reached from a printed code, privacy pages, APIs and `/ai-connect`.

## The update notice

The apps read `https://houzs-it.github.io/houzs-mobile/app-version.json` (`docs/app-version.json` on
`main`) once per start. An app with a newer version there than its own shows a bar that can be closed.
No file, no entry, or anything malformed: nothing happens. Put a version there only once that version
can be downloaded from the store.

```json
{
  "hookka-worker": {
    "android": { "version": "1.3.0" },
    "ios": { "version": "1.3.0", "url": "https://apps.apple.com/app/id0000000000" }
  }
}
```

The request goes to GitHub, not to a company system, and carries nothing about the user beyond what
any web request does (the phone's internet address).
