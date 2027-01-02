# Answers for the store forms

Checked on 29 December 2026 against the 1.1.0 app code (branch `feat/shell-1.1`: privacy manifests, Android manifests, Info.plist) and the web systems the apps open. If an app changes what it collects, change the privacy page (`node docs/privacy.mjs` writes `docs/privacy/`) and these answers together.

Rule for the web systems behind the apps: a new device permission (camera, location, microphone, notifications), a new kind of personal data or a new company that receives data needs, in this order, the privacy page, these answers, a new app version if the permission is not in the app yet, and only then the web release.

## Fix or decide before submitting

1. Video recording: Houzs ERP, Hookka ERP, The Conts ERP, Houzs HR and Houzs Venture let staff record a video from a file button. Their Info.plist now has a microphone purpose string and the tables declare audio. Record a video in each of the five on a real iPhone before submitting; this has not been tried on a device.
2. Hookka, The Conts and Houzs Venture apps: sign and date the authorisation letters and attach them (see Refusals, 5.2.1).
3. Answer the trader question (see Console questions for all seven).

## Houzs Venture: before it can be submitted

Checked on 2 January 2027 against the public code of the Venture Portal (commits `d679969` and `565217c`) and its public pages, without signing in. That system belongs to another team; this repository only holds the app around it. `notReady` in `scripts/lib/listings.mjs` keeps it out of the store folders and the Apple script, and it is not in the iPhone release list (`.github/workflows/ios-release.yml`), until the first three points are done.

1. **Demo copy.** A separate copy of the system with invented data only, and a review sign-in for it: no code, no forced password change, clock-in from any place, a payslip, a claim, a customer conversation that sends nothing outside. The app opens one address only, so signing in at `erp.houzsventure.com` with the review account has to lead to the demo copy; a demo on another address cannot be reached from the app. The live system holds real finance, pay and customer records, so no reviewer may ever be given a sign-in to it.
2. **Privacy.** The system's own privacy page speaks to customers only, and it names Houzs Century Sdn Bhd, while the system itself and our page name HOUZS Venture Holding Sdn Bhd. Somebody at the company has to say which company is responsible for the data, and confirm that `docs/privacy/houzs-venture.html` says what the system does with staff data and who receives it.
3. **Permission letter** from HOUZS Venture Holding Sdn Bhd (see Refusals, 5.2.1), and its own confirmation of the company name and the icon.

Wanted, but neither store has to wait for it:

4. **Removing an account.** There is no "Request account removal" in the system (the other apps have one). The company makes every account and the privacy page gives an email for removal, so this does not stop Google. Ask for it before Apple. Until it is there, the ready reply for Apple 5.1.1(v) may not be used.
5. **Agreement about changes.** The rule above ("Rule for the web systems") has to hold for a system we do not run: a new phone permission or a new receiver of data is told to us before it goes live.
6. **Files.** Stored files are fetched from the file storage by the page. The system's own notes say the storage allows `erp.houzsventure.com`. Not tried: it needs a sign-in, so open a receipt and a PDF on Android in the demo copy.
7. **Reporting.** Staff exchange messages with customers and there is no way to report or block a person. Apple 1.2 and Google may ask for one.
8. **Alerts.** The system's alerts use the browser's own push, which an app of this kind does not have. They do not arrive in the app; the phone relay (`push-relay/`) has no entry for this system.
9. **Links in emails** (invitation, new password) open in the phone's browser, not in the app. The person then signs in to the app with the new password.

The address: on 2 January 2027 `erp.houzsventure.com`, on the company's own domain, and the hosting company's free address `venture-portal-chi.vercel.app` both gave the same build of the system. The app opens the first. It is inside the app, so changing it later needs a new app version on every phone.

## Before submitting

- A review account per app, with invented data only, that stays active for later reviews: no forced password change, no two-step sign-in. Its name and password go only into App Store Connect and Play Console, never into this file or the repository.
- Houzs ERP: one email account. It opens the review copy (ERP repository, `docs/modules/store-review-copy.md`); its password is the copy's, not the locked production account's. Build the copy again on the day you submit: the delivery stops, approvals and payslips are dated from the day of the build. The first demo company has 14 days of stops (the second only that day and the next), so build it again before day 14 if the review is still open, or earlier if a change to the system alters something a demo screen reads.
- The Conts: an office account and a worker account (employee ID and PIN). The worker's payslip is for the month before the review copy is built, so build the copy in the month you submit.
- Both Hookka apps: the review copy is switched on and has its two review sign-ins (ERP repository, `docs/STORE-REVIEW-COPY.md`). Build it again in the month you submit.
- Hookka Worker: the demo worker and a sample job card QR picture (a waiting Upholstery job card, printed from the review copy). The demo worker has one finalised payslip, dated the month the review copy is built, and only the month marked "now" offers to save it. Build the review copy again in the month you submit, and again if a review runs into the next month.
- Hookka ERP: a rack QR picture (made on the Warehouse screen). The demo order DO-DEMO-05 offers "Capture POD" only until a proof is saved; build the copy again before a new submission.
- Houzs HR: a demo company with no office location, so clocking in works from anywhere (`scripts/seed-demo-company.mjs` in the HR repository). Run it again when the year or month changes: it adds that year's annual leave and the two payslips before the run.
- Connects: a demo company with invented conversations and no WhatsApp number connected, so that nothing is sent (Actions > "Store review account"; the sign-in is the Houzs ERP account of the same address, so set up both). The demo conversations hold text only. Check that the sign-in robot check passes inside the app on a phone outside Malaysia.
- Try every line of each review note on a real iPhone, an iPad and an Android phone with the review account. None of the notes has been tried on a device yet.
- iOS release (UNTESTED, no Apple account yet): the workflow signs without a registered device. If Apple refuses that, register one iPhone on the team first (Certificates, Identifiers & Profiles > Devices).
- Play Console: Google keeps the app signing key (the default); our own key only signs the upload. A phone that has the direct download must uninstall it before installing from Play.

## Console questions for all seven

Pages read on 27 December 2026.

### Trader status (owner to answer)

| | Google Play | Apple |
| --- | --- | --- |
| Who is asked | Every developer account, wherever its apps are distributed | Every developer, asked at the next new app submission |
| By when | 1 February 2027; a new account when it is made | At the first submission |
| What a trader is | A person or organisation acting for purposes tied to its trade, business, craft or profession | A trader under European Union law |
| Non-trader | Allowed if the apps are not distributed in the EEA or UK (ours: Malaysia only) | No contact details to give; Apple says a developer who does not distribute in the EU is not acting as a trader on the App Store, but still declares |
| Shown publicly for a trader | Contact details and D-U-N-S number, from 1 March 2027 | Address, telephone and email on the product page in EU countries |
| If wrong or late | A missed date can block updates and remove apps; a false non-trader answer can end the account | Not stated on the page read |

Sources: [Google](https://support.google.com/googleplay/android-developer/answer/17594752), [Apple](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/). Ask the company secretary or a lawyer if unsure.

Owner's answer, Google: ______________  Apple: ______________

### Mac and Vision Pro (Apple)

Opt out of both for all seven: in each app's Pricing and Availability, clear "Make this app available" under [Apple silicon Mac](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-of-iphone-and-ipad-apps-on-macs-with-apple-silicon/) and under [Apple Vision Pro](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-of-iphone-and-ipad-apps-on-apple-vision-pro/). Neither has been tried.

### Advertising ID (Google)

"Does your app use an advertising ID?" No, for all seven. The apps have no ads, and the Android build check in CI fails if a build asks for the `AD_ID` permission.

### Precise location declaration (Google)

[Google's page](https://support.google.com/googleplay/android-developer/answer/17033915): every app that asks for `ACCESS_FINE_LOCATION` completes a declaration in Play Console, which opens in December 2026; compliance is mandatory from 27 January 2027. Hookka ERP and Connects ask for no location. For all five below, add if asked about the location button: it is required for apps that target Android 17 (API 37); this app targets Android 16 (API 36). Raising the target means deciding about the button first.

| App | Why approximate location is not enough |
| --- | --- |
| Hookka Worker | Factory workers clock in and out in the app, and the company checks whether that was at the factory, within 200 metres. Approximate location covers about 3 square kilometres, so it cannot tell. Location is never read in the background. |
| Houzs ERP | Staff clock in and out and are compared with their work site (200 metres by default), drivers record arrival at a delivery stop and report where a lorry broke down, and during a delivery trip the dispatch team follows the lorry while the app is open. Each needs the street, not the district. Location is never read in the background. |
| The Conts ERP | Cleaners, technicians and renovation workers clock in at rental buildings, and the record is compared with the building, within 200 metres by default. Approximate location cannot tell one building from another. Location is never read in the background. |
| Houzs HR | Employees clock in and out, and the company accepts it only within a set distance of an office, often a few hundred metres. Approximate location cannot show that. Location is never read in the background. |
| Houzs Venture | Employees clock in and out, and the record is compared with their work place, which has a set distance around it. Approximate location covers about 3 square kilometres, so it cannot tell. Location is never read in the background. |

## Notes for the reviewer (Apple)

Paste the block for the app into App Review Information > Notes (4000 bytes at most). Put the sign-in into the Sign-In Information fields, and any second account into the attachment or the private note field of the console.

Review account (console only): user name ______________  password ______________
Second account, where the block asks for one (console only): user name ______________  password / PIN ______________

### Hookka Worker

```text
Used by factory workers of Hookka Industries Sdn Bhd and Hookka Manufacturing Sdn Bhd. Published by their related company, Houzs Century Sdn. Bhd., with their permission (letter attached).
The company creates and removes every account. There is no public sign-up. Nothing is sold and there are no in-app purchases.
Hookka Worker and Hookka ERP are two apps for two different groups at the same company, and they use the same company system. Hookka Worker is the shop-floor app: factory workers sign in with an employee number and PIN and see their clock-in, job cards, leave, pay and work reports. Office staff use Hookka ERP with a work email and see orders, production and warehouse.
This app is intended for unlisted distribution: it is an employee app, and staff get the link from their company. Using it needs an account that the company gives to its staff.

The review account works on a separate copy of the system with invented data, marked by a banner. Email, company chat, meetings, IT Support and AI are not connected to anything outside in that copy. Screens that use email, meetings, IT Support or AI show invented records or a fixed demo reply, and nothing is sent outside.

Sign-in: enter the employee number and 6-digit PIN. A forgotten PIN is reset from "Forgot PIN?" with the employee number and the last 4 digits of the registered phone; review does not need this.

- Selfie and location clock-in: Home > Clock in. The front camera opens for a selfie, then location is read. Both are needed. Being away from the factory does not stop the clock-in; it is marked for the office.
- QR scan: Home > SCAN JOB CARD, then point the camera at the attached sample QR: ______________ (scan with this button in the app; the phone's own camera opens a web browser instead).
- Document: Pay > "Save payslip as PDF" opens this month's payslip (the month marked "now") inside the app.
- Print: on that payslip tap "Print, save" at the top to open the phone's print sheet.
- Report a message or person: on Home, open the notice "Welcome to the demo factory"; "Report message" and "Report this person" are under it.
- App lock: after the first launch, close the app completely and open it again (or leave it for 5 minutes). The phone asks for Face ID, Touch ID, fingerprint or passcode. A phone with no passcode is not locked. The app receives only yes or no.
- Offline page: turn on airplane mode, close the app and open it again. The app shows its own "Cannot reach the server" page with a Try again button. (If the site has a saved copy on the phone, that may show instead.)
- First-launch notice: on the first start, before sign-in, the app says what it uses and names the AI service; tap "I agree". It links to the privacy policy.

The location prompt appears when the home screen first opens, and the camera prompt when Clock in is tapped (or Scan job card, if used first). The app has no ads and no tracking. Company announcements may be translated by an AI service, Anthropic in the United States. When an authorised member of staff asks an AI assistant about company records, the records needed for the answer are sent to that service.
```

### Hookka ERP

```text
Used by office and supervisory staff of Hookka Industries Sdn Bhd and Hookka Manufacturing Sdn Bhd. Published by their related company, Houzs Century Sdn. Bhd., with their permission (letter attached).
The company creates and removes every account. There is no public sign-up. Nothing is sold and there are no in-app purchases.
It is a separate app from Hookka Worker: this is the office system (orders, production, warehouse, delivery), with a different sign-in (work email), different users and different screens.
This app is intended for unlisted distribution: it is an employee app, and staff get the link from their company. Using it needs an account that the company gives to its staff.

The review account works on a separate copy of the system with invented data, marked by a banner. Email, company chat, meetings, IT Support and AI are not connected to anything outside in that copy. Screens that use email, meetings, IT Support or AI show invented records or a fixed demo reply, and nothing is sent outside.

Sign-in: work email and password.

- QR scan: menu button (top left) > Warehouse, then the scan icon beside "Find rack", and point the camera at the attached sample QR: ______________
- Camera: Delivery > open DO-DEMO-05 > Proof of delivery > Capture POD > Add photos.
- Document download: Sales > open an order > the three-dot button > Download PDF. The PDF opens in the phone's viewer, where it can be shared or printed.
- Report: Announcements > "Welcome to the demo factory" has "Report message" and "Report this person". Answers of the AI assistant, which is in the desktop layout, have "Report this answer"; in this copy the assistant gives one fixed demo answer.
- App lock: after the first launch, close the app completely and open it again (or leave it for 5 minutes). The phone asks for Face ID, Touch ID, fingerprint or passcode. A phone with no passcode is not locked. The app receives only yes or no.
- Offline page: turn on airplane mode, close the app and open it again. The app shows its own "Cannot reach the server" page with a Try again button. (If the site has a saved copy on the phone, that may show instead.)
- First-launch notice: on the first start, before sign-in, the app says what it uses and names the AI service; tap "I agree". It links to the privacy policy.

The camera and microphone prompts appear the first time a function needs them (the microphone when a video is recorded). The app has no ads and no tracking. Some documents, messages and questions are processed by an AI service, Anthropic in the United States.
```

### Houzs ERP

```text
Used by staff and authorised delivery partners of Houzs Century Sdn. Bhd. and its related companies: office staff, drivers and helpers.
The company creates and removes every account. There is no public sign-up. Nothing is sold and there are no in-app purchases.
It is a separate app and system from our other apps: Houzs Century's retail business system, with its own database and screens.
This app is intended for unlisted distribution: it is an employee app, and staff get the link from their company.

Sign-in: email and password. One review account covers everything below; no second account or PIN is needed.

The review account works on a separate full copy of the system: all data in it is invented, and nothing done there affects real records. Some finance lists start empty. There are two demo companies, Demo Furniture Sdn Bhd and Demo Outlet Sdn Bhd. Email, company chat, the account book and AI are not connected: a send is only recorded, and AI answers start "Demo answer".

The app has two layouts. A phone and a small tablet show the phone layout, with a round Menu button and the tabs Orders, Service, Calendar and Profile. A 13-inch iPad, or any iPad 1024 points or wider (such as a smaller one turned sideways), shows the computer layout, with a side menu. All modules open from the Menu button or the side menu.

Phone layout:
- Delivery run and trip location: Menu > Last Mile Delivery (Driver). The demo stops of Demo Furniture Sdn Bhd are under Today. A trip is in progress, so it asks for location, shows "Location sharing on" and sends the position about every 25 seconds while the app is open, never in the background or when closed.
- Vehicle breakdown: a driver's breakdown report also records the location, when the driver files one.
- Selfie and location clock-in: Menu > Punch In / Out > Clock in (take a selfie). The location is saved with the record when the phone gives it.
- Demo order and document download: Orders > DEMO-SO-001 > PDF > Download PDF.
- Service case: the Service tab. Calendar: the Calendar tab. Change company: Profile > Company.
- Report: Menu > Projects > Demo Living Expo, then Chat: "Report message" and "Report this person" are under other people's messages.

Computer layout (wide iPad):
- Demo order and document download: side menu > Sales Orders > DEMO-SO-001 > Print PDF > Download PDF.
- Service case: side menu > Service Cases. Calendar: side menu > Projects > Calendar. Change company: the company name button in the top bar.
- Report: side menu > Projects > Project List > Demo Living Expo, then Chat: the same two links. "Report this answer" is under the answers of the Assistant (the round robot button); only this layout has it.
- Delivery run and trip location: side menu > Transportation > Last Mile Delivery (Driver); as in the phone layout.
- Selfie clock-in and the breakdown location are in the phone layout only: use an iPhone, or a smaller iPad held upright.

Both layouts:
- The PDF opens in the device's viewer, to share or print.
- App lock: after the first launch, close the app completely and open it again (or leave it for 5 minutes). The phone asks for Face ID, Touch ID, fingerprint or passcode. A phone with no passcode is not locked. The app receives only yes or no.
- Offline page: turn on airplane mode, close the app and open it again. The app shows its own "Cannot reach the server" page with a Try again button. (If the site has a saved copy on the phone, that may show instead.)
- First-launch notice: on the first start, before sign-in, the app says what it uses and names the AI service; tap "I agree". It links to the privacy policy.

The camera, location and microphone prompts appear the first time a function needs them (the microphone when a video is recorded). The app has no ads and no tracking. Some documents, messages and questions are processed by an AI service, Anthropic in the United States.
```

### The Conts ERP

```text
Used by staff of The Conts Sdn Bhd, which manages short-stay rental units: office staff and field staff (cleaners, technicians and renovation workers). Published by its related company, Houzs Century Sdn. Bhd., with its permission (letter attached).
The company creates and removes every account. There is no public sign-up. Nothing is sold and there are no in-app purchases.
It is a separate app and system from our other apps: a different company, a different business (rental units), its own database and users. The supply and renovation screens carry the name and logo Dream Crafter; only staff given access see them.
This app is intended for unlisted distribution: it is an employee app, and staff get the link from their company.

Sign-in: tab "Office" takes email and password (Sign-In Information). Tab "Worker" takes employee ID and 6-digit PIN: EMP-9001 (cleaner) and EMP-9002 (technician), one PIN, given in the attached file. No code is sent.

The review accounts work on separate demo copies with invented data. The office account also opens Supply chain, Service cases, Projects and Mail Center, which run on a second demo copy with its own demo database; Supply chain, Service cases and Projects are under "Dream Crafter" at the top of the menu. Meetings and claims are answered from demo data too. Nothing is sent to anyone: email is not delivered, and AI or scanning gives fixed sample results or says it is not set up. Not available: the AI Connector, Demo mode, data import, point of sale, and password, PIN or two-step changes; integrations and system health are view only, and supply chain users, roles and companies cannot be changed. There is no renovation worker account.

Reporting: Office > Menu (on iPad the side menu) > "Dream Crafter" at the top > Projects > Finances > open "Demo home fair" > scroll to Chat: under the message from Demo Colleague are "Report message" and "Report this person".

- Selfie and location clock-in: Worker (cleaner) > Clock > Clock in with a selfie. The location is saved when the phone gives it.
- Camera: Worker (cleaner) > Jobs > open a job under Today or Tomorrow > Start job > add an After photo.
- Document download: Worker (cleaner) > Pay > choose last month in the month list > Save payslip as PDF.
- Print: Office > Menu > Owners > open an owner > "Statement PDF" or "Generate statement" (on iPad "Owner statement PDF" or "Generate owner statement") > "Download PDF" opens the print sheet.
- App lock: after the first launch, close the app completely and open it again (or leave it for 5 minutes). The phone asks for Face ID, Touch ID or passcode. A phone with no passcode is not locked. The app receives only yes or no.
- Offline page: turn on airplane mode, close the app and open it again. The app shows "Cannot reach the server" with a Try again button. (If the site has a saved copy on the phone, that may show instead.)
- First-launch notice: on the first start, before sign-in, the app says what it uses and names the AI service; tap "I agree". It links to the privacy policy.

The camera, location and microphone prompts appear the first time a function needs them (the microphone when a video is recorded). The app has no ads and no tracking. For real staff accounts, some documents, messages and questions are processed by an AI service, Anthropic in the United States.
```

### Houzs HR

```text
Used by employees and HR staff of the Houzs group companies.
The company creates and removes every account. There is no public sign-up. Nothing is sold and there are no in-app purchases.
It is a separate app and system from our other apps: the HR system, holding personnel and payroll records apart from the business systems.
This app is intended for unlisted distribution: it is an employee app, and staff get the link from their company. Using it needs an account that the company gives to its staff.

Sign-in: email and password.

The review account is the manager of a demo company with one invented colleague. Every function of the staff app is open to it: clock in, attendance, leave, overtime, claims, payslips, approvals, company assets, notices to read, manpower requests and profile. Everything in it is invented, and nothing done there reaches real employees. The account cannot change its own password or sign-in email.

- Selfie and location clock-in: Home > Clock in > "Take selfie and clock in". The demo company has no office location, so it works from anywhere.
- Camera: Claims > new claim > take a photo of a receipt.
- Approvals: the tick icon in the bottom bar. Approve or reject the colleague's leave, claim and overtime. Once decided they are gone from the list.
- Manpower request: sending one needs a PDF or Word file from the phone.
- Document download: Payslips > choose a month > Download PDF. It opens in the phone's viewer, where it can be shared or printed.
- App lock: after the first launch, close the app completely and open it again (or leave it for 5 minutes). The phone asks for Face ID, Touch ID, fingerprint or passcode. A phone with no passcode is not locked. The app receives only yes or no.
- Offline page: turn on airplane mode, close the app and open it again. The app shows its own "Cannot reach the server" page with a Try again button. (If the site has a saved copy on the phone, that may show instead.)
- First-launch notice: on the first start, before sign-in, the app says what it uses and names the AI service; tap "I agree". It links to the privacy policy.

The camera, location and microphone prompts appear the first time a function needs them (the microphone when a video is recorded). The app has no ads and no tracking. When an authorised member of staff asks an AI assistant about company records, the records needed for the answer are sent to an AI service, Anthropic in the United States.
```

### Connects

```text
Used by customer service staff of Houzs Century Sdn. Bhd. and its related companies. Customers do not use this app.
The company creates and removes every account. There is no public sign-up. Nothing is sold and there are no in-app purchases.
It is a separate app from our other apps: the customer service messaging platform, with its own screens. Staff sign in with their company's ERP account (for Houzs staff the same email and password as Houzs ERP), but the screens and the work are different. If a sign-in has no access, a "Request access" button appears; it only sends a request for the company to approve and does not create an account.
This app is intended for unlisted distribution: it is an employee app, and staff get the link from their company. Using it needs an account that the company gives to its staff.

Sign-in: staff email and password. No code is asked for the review account. The sign-in page runs a security check by itself; wait for it, then press Sign In.

The review account works in a demo company. It opens the same screens as an administrator, filled with invented people, chats, payment slips and files. A button that would send, cost or change something outside the demo company answers "Demo company: nothing was sent." Three things cannot be completed with it: connecting an outside AI app, entering another company, and opening the company's WhatsApp Manager.
Reporting: tap Internal, open Demo Colleague One, then the three dots at the top, to report or block the person; the three dots beside a message report that message. To report an AI answer, tap Service, open Demo Customer Two, then the three dots under the reply marked Bot.

- Voice message: open a demo conversation and record with the microphone button. The demo company has no WhatsApp number connected, so no real person receives anything.
- Camera and files: in a conversation use the attach button to take a photo or choose a file.
- Document download: first send a photo or file with the attach button (the demo conversations hold text only), then open it in the conversation > Download.
- App lock: after the first launch, close the app completely and open it again (or leave it for 5 minutes). The phone asks for Face ID, Touch ID, fingerprint or passcode. A phone with no passcode is not locked. The app receives only yes or no.
- Offline page: turn on airplane mode, close the app and open it again. The app shows its own "Cannot reach the server" page with a Try again button. (If the site has a saved copy on the phone, that may show instead.)
- First-launch notice: on the first start, before sign-in, the app says what it uses and names the AI service; tap "I agree". It links to the privacy policy.

The camera and microphone prompts appear the first time a function needs them. The app has no ads and no tracking. Some documents, messages and questions are processed by an AI service, Anthropic in the United States.
```

### Houzs Venture

Draft. Written from the code: nothing in it has been tried with a sign-in, and there is no demo copy yet.

```text
Used by staff of HOUZS Venture Holding Sdn Bhd and its related companies: sales, marketing, HR, finance and management. Published by its related company, Houzs Century Sdn. Bhd., with its permission (letter attached).
The company creates and removes every account. There is no public sign-up. Nothing is sold and there are no in-app purchases.
It is a separate app and system from our other apps: HOUZS Venture's own company system, with its own database, sign-in and screens.
This app is intended for unlisted distribution: it is an employee app, and staff get the link from their company. Using it needs an account that the company gives to its staff.

The review account works on a separate copy of the system with invented data. Nothing done there affects real records, and no message reaches a real customer.

Sign-in: work email and password. On a phone the app opens the screens for that person's job. A tablet shows the computer layout.

- Selfie and location clock-in: open Me, then Clock in. The front camera opens for a selfie, and the location is read once.
- Camera: Me > claims > a new claim > add a photo of a receipt.
- Microphone: in a customer conversation, hold the microphone button to record a voice note.
- Document download: Me > Payslip > Download PDF. It opens in the phone's viewer, where it can be shared or printed.
- App lock: after the first launch, close the app completely and open it again (or leave it for 5 minutes). The phone asks for Face ID, Touch ID, fingerprint or passcode. A phone with no passcode is not locked. The app receives only yes or no.
- Offline page: turn on airplane mode, close the app and open it again. The app shows its own "Cannot reach the server" page with a Try again button. (If the site has a saved copy on the phone, that may show instead.)
- First-launch notice: on the first start, before sign-in, the app says what it uses and names the AI services; tap "I agree". It links to the privacy policy.

The camera, location and microphone prompts appear the first time a function needs them. The app has no ads and no tracking. Some documents, messages and questions are processed by an AI service, Anthropic in the United States. Voice notes may be turned into text by ElevenLabs, also in the United States.
```

## App access (Google)

Play Console > App content > App access > "All or some functionality is restricted". Add one set of instructions per account, with the user name and password in their own fields. The text for the instructions box:

| App | Instructions |
| --- | --- |
| Hookka Worker | Staff only app. Sign in with the employee number and 6-digit PIN; no code is sent. The account opens a full demo copy: all people, jobs and pay are invented, and nothing you do affects real records. Home > Clock in takes a selfie and your location and works from any place. Home > Scan job card: use the sample QR picture supplied, or type a job number from SO-DEMO-J01-01 to SO-DEMO-J20-01. Pay: payslip PDF. Report links: under the demo notice on Home. |
| Hookka ERP | Staff only app. Sign in with this email and password; no code is sent. The account opens a full demo copy: all customers, orders, staff and amounts are invented, and nothing you do affects real records. All modules are open from Menu. Mail, meetings, scanning of documents and AI give demo answers; nothing is sent outside. Menu > Warehouse > scan icon uses the camera (sample QR picture supplied). Report links: under the demo notice in Announcements. |
| Houzs ERP | Staff only app. Sign in with this email and password; no code is sent. The account opens a full demo copy: all companies, people, orders and amounts are invented, and nothing you do affects real records. All modules are open under the round Menu button; some finance lists start empty. Tabs: Orders, Service, Calendar, Profile. Second demo company: Profile > Company. Location is used only in the driver's delivery run, Fleet Mileage and Punch In / Out. |
| The Conts ERP | Staff only. All data is invented. "Office" tab: email and password; includes Supply chain, Service cases, Projects and Mail Center. "Worker" tab: employee ID and PIN; Clock (selfie), Pay (last month: payslip PDF). No code is sent. |
| Houzs HR | Staff only; accounts are made by HR. Sign in with this email and password; no code is sent. The account is a manager in a demo company: all people, pay and requests are invented, and nothing reaches real employees. Every function is open. Home: Clock in (selfie and location, works from any place). Tick icon in the bottom bar: approve a colleague's leave, claim or overtime. Payslips: Download PDF. |
| Connects | This app is for company staff only. Sign in with the email and password we gave you; no code is needed. Wait until the security check has finished, then tap Sign In. You are in a demo company: its people, chats and files are invented. Nothing you do is sent to real people. To report or block a colleague, tap Internal, open Demo Colleague One, then the three dots at the top. To report an AI answer, tap Service, open Demo Customer Two, then the three dots under the reply marked Bot. |
| Houzs Venture | Staff only app; the company makes the accounts. Sign in with this email and password; no code is sent. The account opens a demo copy: all people, customers, pay and amounts are invented, and nothing reaches real people. Me: Clock in (selfie and location, works from any place), claims, Payslip (PDF). Draft: the demo copy is not made yet. |

## Apple: age rating questionnaire

[Apple's list of questions](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions). Expected result: 4+. Do not choose "Made for Kids".

| Question | Answer |
| --- | --- |
| Parental controls; age assurance | No |
| Unrestricted web access (each app stays on its own company site; other links open in the phone's browser) | No |
| User-generated content (broadly distributed) | No: internal business records only |
| Social media | No |
| Messaging and chat | Yes for Connects, Houzs Venture, Houzs ERP, Hookka ERP, The Conts ERP (mail or messages); No for Hookka Worker and Houzs HR |
| Shared location | Yes for Hookka Worker, Houzs ERP, The Conts ERP, Houzs HR, Houzs Venture (the company sees clock-in or trip location); No for Hookka ERP and Connects |
| Advertising | No |
| Profanity or crude humour; horror or fear; alcohol, tobacco or drugs; dating | None |
| Medical or treatment information; health or wellness topics | None (Hookka Worker, Houzs HR, Houzs Venture, Houzs ERP and The Conts ERP only store leave and claim details) |
| Mature or suggestive themes; sexual content or nudity | None |
| Violence of any kind; guns or other weapons | None |
| Gambling; simulated gambling; contests; loot boxes | None / No |

Content rights (app information): the app does not contain third-party content.

## Apple: export compliance

All seven: the app uses only the encryption built into iOS and Android (HTTPS and the phone's own unlock). Each Info.plist already says `ITSAppUsesNonExemptEncryption` = false, so no document is uploaded and the question is not asked per build. If Apple asks anyway: "Uses only standard encryption provided by the operating system (HTTPS)". [Apple's page](https://developer.apple.com/help/app-store-connect/reference/app-information/export-compliance-documentation-for-encryption).

## Apple: App Privacy

For all seven: data is collected; every item is linked to the user; none is used for tracking; the purpose is App Functionality, and for Product Interaction also Analytics. This is what each `PrivacyInfo.xcprivacy` declares; tick exactly these.

Why "Contacts" is not ticked anywhere: [Apple](https://developer.apple.com/app-store/app-privacy-details/) and [Google](https://support.google.com/googleplay/android-developer/answer/10787469) both mean the user's own contacts (phone, address book, social graph), which no app reads; the customer, guest, supplier and emergency contact records are declared as Name, Email Address, Phone Number and Physical Address.

| Data type | Hookka Worker | Hookka ERP | Houzs ERP | The Conts ERP | Houzs HR | Connects | Houzs Venture |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Name | yes | yes | yes | yes | yes | yes | yes |
| Email Address | no | yes | yes | yes | yes | yes | yes |
| Phone Number | yes | yes | yes | yes | yes | yes | yes |
| Physical Address | no | yes | yes | yes | yes | yes | yes |
| User ID (employee number, staff code) | yes | yes | yes | yes | yes | yes | yes |
| Contacts | no | no | no | no | no | no | no |
| Photos or Videos | yes | yes | yes | yes | yes | yes | yes |
| Audio Data | no | yes | yes | yes | yes | yes | yes |
| Emails or Text Messages | no | yes | yes | yes | no | yes | yes |
| Precise Location | yes | no | yes | yes | yes | no | yes |
| Payment Info (bank account) | yes | yes | yes | yes | yes | no | yes |
| Other Financial Info | yes | yes | yes | yes | yes | yes | yes |
| Health | yes | yes | yes | yes | yes | no | yes |
| Sensitive Info (race, religion) | no | no | no | no | yes | no | no |
| Other User Content | yes | yes | yes | yes | yes | yes | yes |
| Other Data Types (identity card or passport number, date of birth and the like) | no | yes | yes | yes | yes | no | yes |
| Crash Data | yes | yes | yes | yes | yes | yes | yes |
| Performance Data | yes | yes | yes | yes | yes | yes | yes |
| Product Interaction (screens opened; App Functionality and Analytics) | yes | yes | yes | yes | no | yes | yes |

## Google Play: Data safety

For all seven: data is collected; it is encrypted in transit; none is "shared" (hosting, database, email, error monitoring and AI providers work for us as service providers; for Connects and Houzs Venture, messages go through WhatsApp (Houzs Venture also Messenger and Instagram) because the staff member sends them; in the three ERPs, email goes to the people the staff member addresses it to; Houzs HR and Houzs Venture send payroll filings to government bodies and the bank as the law requires); users can ask for deletion ("Request account removal" in the app, except in Houzs Venture, which has none yet, or the email on the privacy page, section `#delete`). Purpose for every row: app functionality and account management; for diagnostics also analytics and fraud prevention, security and compliance; for app interactions, app functionality and analytics only.

| Data type | Hookka Worker | Hookka ERP | Houzs ERP | The Conts ERP | Houzs HR | Connects | Houzs Venture |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Personal info: name | yes | yes | yes | yes | yes | yes | yes |
| Personal info: email address | no | yes | yes | yes | yes | yes | yes |
| Personal info: user IDs (account number, employee number, staff code) | yes | yes | yes | yes | yes | yes | yes |
| Personal info: address | no | yes | yes | yes | yes | yes | yes |
| Personal info: phone number | yes | yes | yes | yes | yes | yes | yes |
| Personal info: race and ethnicity; religious beliefs | no | no | no | no | yes | no | no |
| Personal info: other info (identity card, date of birth, family) | no | yes | yes | yes | yes | no | yes |
| Financial info: user payment info (bank account) | yes | yes | yes | yes | yes | no | yes |
| Financial info: other financial info (payslips, business records, payment slips) | yes | yes | yes | yes | yes | yes | yes |
| Health and fitness: health info (medical certificates, claims and leave reasons) | yes | yes | yes | yes | yes | no | yes |
| Location: approximate and precise | yes | no | yes | yes | yes | no | yes |
| Messages: emails | no | yes | yes | yes | no | no | no |
| Messages: other in-app messages | no | no | yes | yes | no | yes | yes |
| Photos and videos: photos | yes | yes | yes | yes | yes | yes | yes |
| Photos and videos: videos | no | yes | yes | yes | yes | yes | yes |
| Audio files: voice or sound recordings | no | yes | yes | yes | yes | yes | yes |
| Files and docs | no | yes | yes | yes | yes | yes | yes |
| Calendar: calendar events (meetings) | no | yes | yes | yes | yes | no | yes |
| Contacts | no | no | no | no | no | no | no |
| App activity: app interactions (screens opened) | yes | yes | yes | yes | no | yes | yes |
| App activity: other user-generated content | yes | yes | yes | yes | yes | yes | yes |
| App info and performance: crash logs, diagnostics | yes | yes | yes | yes | yes | yes | yes |

Required or optional: name, sign-in data, app interactions and diagnostics are required; files, photos, videos, messages and recordings are optional (sent only when added). Clock-in selfie: required in Hookka Worker, Houzs HR, Houzs ERP and The Conts, and in Houzs Venture when HR's setting asks for it (answer required). Clock-in location: required in Hookka Worker and Houzs HR; saved when available in Houzs ERP, The Conts and Houzs Venture.

Account creation: the company creates the accounts; an invited person only chooses a password. Answer the data deletion questions and give the `#delete` link of the app's privacy page.

Other declarations: no ads; target audience 18 and over; category Business; content rating questionnaire: see the next section; not a news, government or lending app; no health features (the apps marked "health info" above only store leave and claim details).

## Google Play: content rating

Play Console > App content > Content ratings. Pick the category for utility, productivity, communication or other apps (not a game). The console's wording may differ a little; answer by meaning. Location is Yes for Houzs ERP (the dispatch team follows a trip), and a cautious Yes where the company sees where a clock-in was made.

| Question | Hookka Worker | Hookka ERP | Houzs ERP | The Conts ERP | Houzs HR | Connects | Houzs Venture |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Violence, blood or frightening content | No | No | No | No | No | No | No |
| Sexual content or nudity | No | No | No | No | No | No | No |
| Crude or offensive language | No | No | No | No | No | No | No |
| Drugs, alcohol or tobacco | No | No | No | No | No | No | No |
| Gambling, real or simulated | No | No | No | No | No | No | No |
| Users can communicate or exchange content (messages, photos, files) | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Shares the user's current precise location with other people | Yes | No | Yes | Yes | Yes | No | Yes |
| Users can buy digital goods | No | No | No | No | No | No | No |
| Web browser or search engine | No | No | No | No | No | No | No |
| News or educational product | No | No | No | No | No | No | No |
| In-app way to report content or users, or block a person (Yes only once it is live in that system) | Yes | Yes | Yes | Yes | No | Yes | No |

## Google Play: every data type, Houzs ERP

For the Data safety form, type by type. Everything collected is encrypted in transit and its deletion can be requested.

| Data type | Collected | Shared | Processed ephemerally | Required or optional | Purposes |
| --- | --- | --- | --- | --- | --- |
| Location: Approximate location | yes | no | no | optional | App functionality, Account management |
| Location: Precise location | yes | no | no | optional | App functionality, Account management |
| Personal info: Name | yes | no | no | required | App functionality, Account management |
| Personal info: Email address | yes | no | no | required | App functionality, Account management |
| Personal info: User IDs | yes | no | no | required | App functionality, Account management |
| Personal info: Address | yes | no | no | optional | App functionality, Account management |
| Personal info: Phone number | yes | no | no | optional | App functionality, Account management |
| Personal info: Race and ethnicity | no | no | - | - | - |
| Personal info: Political or religious beliefs | no | no | - | - | - |
| Personal info: Sexual orientation | no | no | - | - | - |
| Personal info: Other info | yes | no | no | optional | App functionality, Account management |
| Financial info: User payment info | yes | no | no | optional | App functionality, Account management |
| Financial info: Purchase history | no | no | - | - | - |
| Financial info: Credit score | no | no | - | - | - |
| Financial info: Other financial info | yes | no | no | optional | App functionality, Account management |
| Health and fitness: Health info | yes | no | no | optional | App functionality, Account management |
| Health and fitness: Fitness info | no | no | - | - | - |
| Messages: Emails | yes | no | no | optional | App functionality, Account management |
| Messages: SMS or MMS | no | no | - | - | - |
| Messages: Other in-app messages | yes | no | no | optional | App functionality, Account management |
| Photos and videos: Photos | yes | no | no | required | App functionality, Account management |
| Photos and videos: Videos | yes | no | no | optional | App functionality, Account management |
| Audio files: Voice or sound recordings | yes | no | no | optional | App functionality, Account management |
| Audio files: Music files | no | no | - | - | - |
| Audio files: Other audio files | no | no | - | - | - |
| Files and docs: Files and docs | yes | no | no | optional | App functionality, Account management |
| Calendar: Calendar events | yes | no | no | optional | App functionality, Account management |
| Contacts: Contacts | no | no | - | - | - |
| App activity: App interactions | yes | no | no | required | App functionality, Analytics |
| App activity: In-app search history | no | no | - | - | - |
| App activity: Installed apps | no | no | - | - | - |
| App activity: Other user-generated content | yes | no | no | optional | App functionality, Account management |
| App activity: Other actions | no | no | - | - | - |
| Web browsing: Web browsing history | no | no | - | - | - |
| App info and performance: Crash logs | yes | no | no | required | App functionality, Account management, Analytics, Fraud prevention, security and compliance |
| App info and performance: Diagnostics | yes | no | no | required | App functionality, Account management, Analytics, Fraud prevention, security and compliance |
| App info and performance: Other app performance data | no | no | - | - | - |
| Device or other IDs: Device or other IDs | no | no | - | - | - |

## Google Play: financial features

All seven: "My app doesn't provide any financial features". Every app must answer this [declaration](https://support.google.com/googleplay/android-developer/answer/13849271).

Reason, for Hookka and The Conts where salary advances appear: they are the employer's own payroll records. The office records an advance the company has already paid to its employee, and the employee sees it as a deduction on the payslip. The app offers no loan or wage advance: nobody can apply for, receive or repay money through it, and no fee or interest is charged. Google's [definition of earned wage access](https://support.google.com/googleplay/android-developer/answer/9876821) is a financial service that lets a person take wages early; the page does not speak about employers' records, so this is our reading. If Google disagrees, do not argue a second time: ask Play policy support which option to tick.

Houzs Venture is the company's own book-keeping: staff record and approve the company's payments there and see reports. No money moves through the app, no bank is connected to a person's own account, and it offers staff no loan, payment or investment.

## Order of submission

1. Both developer accounts verified; company name and address the same in D-U-N-S, Apple and Google. Back up the signing folder offline.
2. Review accounts and demo data made; every line of the review notes tried on devices; screenshots taken.
3. Houzs ERP, Connects and Houzs HR first, on both stores, in that order. Connects has a robot check on its sign-in: try it on a phone outside Malaysia before sending.
4. Then Hookka Worker, Hookka ERP and The Conts ERP, and Houzs Venture last, once its own list above is done. One at a time throughout, each after the one before is approved.
5. Apple, for each app: the owner decided on 29 December 2026 that the Apple apps are unlisted (download by link only, not in search). Apple offers no such choice when the app is made: set the distribution method to Public with manual release, submit with the note (it says the app is for unlisted distribution), then send the [unlisted app request](https://developer.apple.com/contact/request/unlisted-app/) the same day. Do not release the app until its distribution method reads Unlisted. Apple's help says an approved app's method cannot be changed except from public to unlisted, so count on a new app record if one is ever to be public. Google stays public. ([How it works](https://developer.apple.com/support/unlisted-app-distribution/), read on 29 December 2026.)
6. If one is refused for something all seven share, fix it in all seven before sending the next.

## Refusals and ready replies

Reply in the same thread, fix what is true in the complaint first, and do not resubmit unchanged. Replace the words in capitals, and send a reply only after checking that everything it says is true.

**Apple 3.2 (app for a specific business, not for the public)**

> Thank you. APP is an employee app of COMPANY, used on the staff's own phones, which the company does not manage. We have asked for unlisted distribution of APP (request dated DATE). Please review it for unlisted distribution.

If Apple refuses the unlisted request itself, ask the owner: the other way is a private custom app through Apple Business, which needs an account there and a new app record.

**Apple 4.2 (minimum functionality, a website in an app)**
> Thank you. APP is a work tool our staff use daily, and it uses the phone beyond a website: SELFIE AND LOCATION CLOCK-IN / QR SCAN / PHONE UNLOCK LOCK / PRINT SHEET AND FILE VIEWER / OFFLINE PAGE. The review notes say where each one is; the review account reaches all of them. Could you tell us which part you found insufficient?

(Name only what that app has.)

**Apple 4.3 (spam, similar apps)**
> Thank you. Our apps are for different people doing different work: APP is used by WHO to do WHAT, with its own SIGN-IN and screens. The others do DIFFERENT THING. They share our app frame (app lock, printing, downloads). We are glad to discuss this in an App Review consultation.

For Hookka Worker and Hookka ERP do not say they are different systems. Use:
> Thank you. Hookka Worker and Hookka ERP are two apps for two different groups at the same company and they use the same company system. Hookka Worker is for factory workers, who sign in with an employee number and PIN and see their clock-in, job cards, leave, pay and work reports. Office staff use Hookka ERP with a work email and see orders, production and warehouse. We are glad to discuss this in an App Review consultation.

If it is refused again for Hookka Worker against Hookka ERP: join them into one app with two sign-in doors.

**Apple 5.2.1 (names or logos of another company)**
> Thank you. COMPANY is a related company of Houzs Century Sdn. Bhd., which publishes this app for it. A signed letter from COMPANY allowing us to publish APP with its name and logo is attached.

If the letter is not accepted, that company opens its own developer account.

**Apple 2.1 (could not sign in, something did not work, more information needed)**
> Thank you. We have checked the review account: it signs in from outside Malaysia with no code. Steps: STEPS. The server is running. A screen recording of the function on a real device is attached.

**Apple 5.1.1(v), if raised (account deletion)**
> Users cannot create accounts in the app: the company creates each one for its employee and removes it. An employee can ask for removal inside the app at any time: WHERE > "Request account removal", which sends the request to TEAM. The privacy policy also gives it@houzscentury.com. The review account shows the item.

WHERE and TEAM: Hookka Worker: Me screen, IT. Hookka ERP: Change password screen, IT. Houzs ERP: your profile, IT. The Conts ERP: My account (field staff: tap the Settings gear, then My account), IT. Houzs HR: Settings, HR. Connects: your profile, IT. Houzs Venture has no such item yet, so do not send this reply for it. Do not press the send button with a review account on a live system. Send this reply only once that system's release with the item is live.

**Google: web view or "webview spam"**
> APP is our own company's system, shown by the company that operates it (or with the written permission of its related company, attached). It is not for affiliate traffic. It adds app lock, printing, file viewing and an offline page, and uses the camera, location or microphone where the work needs it.

**Google: repetitive content**
> APP and our other apps serve different companies or different staff, with different screens and functions. APP is used by WHO to do WHAT.

**Google: app access (could not sign in or see a feature)**
> We have checked the sign-in in App access: it is reusable, needs no code and works from any country. Please use "STEPS". A sample QR picture is attached where a scan is needed.
