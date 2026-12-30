# Phone alerts: what the apps still need

For 1.2 or later. **Nothing here is built.** The apps ask for no notification permission and hold no notification code. The sender exists (`push-relay/`) and is off.

## Why there is no app code yet

A switched-off half would have had nothing to do and no way to be tested:

- **Android** needs the Firebase library and a `google-services.json` to get a token.
- **iPhone** needs no Firebase, but it needs the `aps-environment` entitlement, and an app signed with it fails to sign until the Apple App ID has Push Notifications turned on. A file in the repository cannot switch that on.
- **No web system takes a token yet**, and none sends to the relay. A token would have nowhere to go.
- **Which page a tap opens** has not been agreed with any system.

## What each app needs (all six, Android and iPhone)

1. **A switch.** Android: everything below is compiled only when `apps/<app>/android/app/google-services.json` exists: the Firebase Messaging dependency, the Java sources, and a manifest with `POST_NOTIFICATIONS` and the service. `app/build.gradle` already applies the Google plugin only when the file is there; the rest has to hang on the same test, so that a build without the file is the build of today. iPhone: the entitlement and a `Push` flag in the app's files, added by `shared/sync.mjs` for the apps listed as ready, once their App ID has Push.
2. **Asking, at a sensible moment.** Never at first launch. The web system, after sign-in, shows "Turn on phone alerts" and only when the relay's `GET /status` says the platform is ready. The button calls the app (`Shell.pushEnable()`), which asks the phone. If the app has no alerts the call is not there and the page shows nothing. Refused: say how to turn it on in the phone's settings, and do not ask again by itself.
3. **Token.** The app returns `{ token, platform, app, lang }` to the page. The page registers it with its own signed-in session, so the app never holds a password or talks to the relay. On each start the page asks for the token again (it can change) without any prompt. On sign-out the page removes it: these phones can be shared.
4. **Tap.** The alert carries only `type` and `ref`. The app looks `type` up in a per-app list and opens that page through the same check as a tapped link (`shared/Links.java`, `shellLink`), so an alert can never open anything that is not the app's own page. Unknown type: the start page. A tap that starts the app must wait behind the app lock, as a link does.
5. **While the app is open.** iPhone: show the banner. Android shows nothing by itself for an open app: the app has to post it.

## Proposed pages, to be confirmed by each system

Each system says which types it sends and which page answers each, including whether `?ref=` means anything there. Until then every type opens the fallback.

| app | fallback | likely pages |
| --- | --- | --- |
| Hookka Worker | `/worker` | pages under `/worker` for leave, attendance, announcements |
| Hookka ERP | `/notifications` | `/announcements`, `/meetings` |
| Houzs ERP | `/notifications` | `/announcements`, `/my-requests`, `/meetings` |
| The Conts ERP | `/notifications` | `/my-claims` |
| Houzs HR | `/` | `/leave`, `/approvals`, `/claims`, `/overtime`, `/announcements` |
| Connects | `/inbox` | the conversation named by `ref` |

## Values needed from outside

| value | who supplies it | where it goes |
| --- | --- | --- |
| Firebase project (Analytics off) with the six package names; `google-services.json` | Owner, with the company Google account | `apps/<app>/android/app/` on the build machine. Git ignores it: this repository is public. |
| Firebase service account key | Owner | Cloudflare secret `FCM_SERVICE_ACCOUNT` of the relay only |
| Apple Developer account verified; **Team ID** | Owner | relay secret `APNS_TEAM_ID`; also needed for the app links |
| Push Notifications turned on for the six App IDs | Owner, or Claude in the signed-in account if the owner says so | Apple Developer portal |
| APNs key (`.p8`, downloads once) and **Key ID** | Owner | relay secrets `APNS_PRIVATE_KEY`, `APNS_KEY_ID` |
| Cloudflare account on Workers Paid; five caller passwords | Owner picks the account; see `push-relay/README.md` | relay and each system |
| Register and remove a token, send, per system | Each web system's code (no outside account) | Hookka, Houzs ERP, The Conts, HRMS, Connect |
| Native-speaker check of the Malay, Chinese, Burmese, Bengali and Nepali alert words | Owner arranges | `push-relay/src/types.js` |

## Store forms and privacy, when it ships (not before)

- Privacy pages: the phone's notification token is kept with the person's account; Google (Android) or Apple (iPhone) deliver the alert; the words are fixed sentences with no names or amounts.
- Google Data safety: add **Device or other IDs**. Apple App Privacy: add **Device ID**, linked to the user, app functionality, no tracking. Add the same to each `PrivacyInfo.xcprivacy`.
- First-launch notice (`shared/consent.mjs`): add the line and raise its version.
- Review notes: how to turn alerts on, and that refusing changes nothing else.

## Order of work

1. Owner: Firebase project, Apple Team ID, APNs key, relay account.
2. One system (Hookka Worker suggested) adds register, remove and send, and agrees its pages.
3. Build the app side for that one app, try it on a real Android phone and a real iPhone, then the other five.
