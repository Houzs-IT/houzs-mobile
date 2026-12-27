# Answers for the store forms

Same facts as the privacy pages, which `node docs/privacy.mjs` writes to `docs/privacy/`. If an app changes what it collects, change both.

Rule for the web systems behind the apps: a new device permission (camera, location, microphone, notifications), a new kind of personal data or a new company that receives data needs, in this order, the privacy page, these answers, a new app version if the permission is not in the app yet, and only then the web release.

## Google Play: Data safety

All six: data is collected; encrypted in transit; not sold; not used for advertising or tracking. Deletion request: the privacy page of the app, section `#delete`. Hosting, database, email, error monitoring and AI providers work for us on our instructions (service providers), which Google does not count as sharing.

| App | Personal info | Photos and files | Precise location | Audio | Messages | Financial info | Health info |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hookka Worker | name, employee number | clock-in selfie, required | clock-in, required | no | no | payslips | no |
| Hookka ERP | name, email; customer and supplier contacts | work photos and documents, optional | no | no | no | business records | no |
| Houzs ERP | name, email; customer and supplier contacts | selfie; work photos and documents | clock-in, delivery stops, and about every 25 seconds during an assigned trip while the app is open | no | no | business records, payment slips | no |
| The Conts ERP | name, email; guest and owner contacts | work photos and documents, optional | job and delivery stops, and during an assigned trip while the app is open | no | no | business records | no |
| Houzs HR | name, email, phone, address, date of birth, IC or passport number, marital status, family, emergency contact; race and religion where recorded | selfie, receipts, leave documents | clock-in, required | no | no | bank account, payslips, claims | medical certificates and medical claims |
| Connects | name, email; customer contacts | attachments, optional | no | voice messages, optional | customer conversations, carried by WhatsApp (Meta) | payment slips | no |

All six also collect app info and performance: crash logs, diagnostics and sign-in logs.

Purpose for every row: app functionality and account management; for the logs also security.

Account creation: accounts are created by the company. Someone invited finishes the account by choosing a password, so answer the data deletion questions and give the `#delete` link.

Other declarations: no ads; target audience 18 and over; category Business; content rating questionnaire: no to all content questions, and for Connects yes to "users can communicate"; not a news, government or lending app; health features: none (Houzs HR only stores leave documents).

## Apple: App Privacy

Same table. Every item is "linked to the user", none is "used for tracking". Purpose: App Functionality. Diagnostics: crash data and performance data. Sensitive info: Houzs HR only (race, religion). Export compliance: only standard HTTPS encryption, already declared in each Info.plist.

## Notes for the reviewer (both stores)

Paste the common part, then the part for the app. Put the demo sign-in in the console's own fields, never in this public file.

Common:

> This app is for employees of the Houzs Century group. There is no public sign-up: the company creates each account. The demo account given here holds invented data only and stays active for future reviews. Several wrong tries in a row lock the sign-in for about 15 minutes. No emailed code is needed.
> The camera and location prompts appear the first time a function needs them. Location is read only while the app is open. If you unlock the app with a fingerprint or face, the phone does the check and the app receives only yes or no.
> Some functions use an AI service (Anthropic) as described in the privacy policy.

Apple only, if the owner chooses an unlisted app:

> We ask for unlisted distribution: the app is only for our own staff and we will share the link with them.

Per app:

- Hookka Worker: sign in with the employee number and 6-digit PIN. Tap Clock in: the camera and location prompts appear. Being away from the factory does not stop the clock-in. To try the scanner, use the sample job card QR picture attached.
- Hookka ERP: sign in with email and password. Orders and production are on the home screen; the scan button opens the camera.
- Houzs ERP: office staff sign in with email and password; drivers tap "Driver or helper" and use a staff code and PIN. Both demo accounts are given. While a delivery trip is in progress and the app is open, the driver's position is sent to the dispatch team.
- The Conts ERP: sign in with email and password. Open a cleaning or maintenance job to add a photo.
- Houzs HR: sign in with email and password. Tap Clock in: the selfie and location prompts appear. The demo company has no office location, so clocking in works from anywhere.
- Connects: sign in with email and password. The demo inbox holds invented conversations and sending is switched off for it, so no real customer receives a message. The microphone is used only for voice messages.

## Before submitting

- Demo accounts: one per app and per store, no forced password change, no two-step sign-in. Houzs HR: a demo company with no office location. Houzs ERP: a demo driver with one trip. Connects: a demo company that cannot send.
- Sample job card QR picture for Hookka Worker.
- Play Console, when creating each app: choose to use our existing signing key. Otherwise staff who installed the direct download must uninstall it before they can install from Play.
