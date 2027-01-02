# Houzs mobile apps

Seven Capacitor shells that wrap the live web systems as installable Android/iOS apps.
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
| Houzs Venture (not ready to submit, see docs/store-forms.md) | com.houzsventure.portal | venture-portal-chi.vercel.app |

Build: JDK 21 + Android SDK, `cd apps/<app>/android && ./gradlew bundleRelease`.
Signing reads `~/Desktop/houzs-mobile/signing/keystore.properties` (never committed).
Privacy policies for the store listings are served from `docs/privacy/` via GitHub Pages.
