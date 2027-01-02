# Houzs mobile apps

Six Capacitor shells that wrap the live web systems as installable Android/iOS apps.
Each app loads its system's production URL; web deploys update the app content
automatically, so the shell only changes when permissions or icons change.

| app | package | wraps |
|---|---|---|
| Hookka Worker | com.hookka.worker | erp.hookka.com/worker |
| Hookka ERP | com.hookka.erp | erp.hookka.com |
| Houzs ERP | com.houzscentury.erp | erp.houzscentury.com |
| The Conts ERP | com.theconts.erp | erp.theconts.com |
| Houzs HR | com.houzscentury.hr | hrms.houzscentury.com |
| Connects | com.houzscentury.connect | chat.houzscentury.com |

Build: JDK 21 + Android SDK, `cd apps/<app>/android && ./gradlew bundleRelease`.
Signing reads `~/Desktop/houzs-mobile/signing/keystore.properties` (never committed).
Privacy policies for the store listings are served from `docs/privacy/` via GitHub Pages.

The unlock screen (`shared/AppLock.java`, `shared/AppDelegate.tail.swift`) is one code for all six: change it
there, run `node shared/sync.mjs`, and keep each app's button colours in `shared/brand.mjs`.
