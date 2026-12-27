# Answers for the store forms

Same facts as the privacy pages in `docs/privacy/`. If an app changes what it collects, change both.

## Google Play: Data safety

All six: data is collected; encrypted in transit; not sold; not used for advertising or tracking. Deletion request: the "Your choices" section of the app's privacy page (`#delete`). Hosting providers act as processors for us, which Google does not count as sharing.

| App | Personal info | Photos | Precise location | Audio | Messages | Financial info |
| --- | --- | --- | --- | --- | --- | --- |
| Hookka Worker | name, employee number | clock-in selfie, required | clock-in, required | no | no | payslips |
| Hookka ERP | name, email | work photos, optional | no | no | no | business records |
| Houzs ERP | name, email | selfie and work photos | clock-in and delivery stops | no | no | business records |
| The Conts ERP | name, email | work photos, optional | delivery and job stops | no | no | business records |
| Houzs HR | name, email, employment details | selfie, receipts | clock-in, required | no | no | payslips, claims |
| Connects | name, email, customer contacts | attachments, optional | no | voice messages, optional | customer conversations | payment slips |

Purpose for every row: app functionality and account management.

Other declarations: no ads; target audience 18 and over; category Business; content rating questionnaire: no to all content questions, and for Connects yes to "users can communicate"; not a news, health, government or lending app.

## Apple: App Privacy

Same table. Every item is "linked to the user", none is "used for tracking". Purpose: App Functionality. Export compliance: only standard HTTPS encryption, already declared in each Info.plist.

## Notes for the reviewer (both stores)

> This app is for employees of the Houzs Century group. There is no public sign-up: the company creates each account. Please sign in with the demo account given here; it holds sample data only.
> Location is read when a person clocks in or arrives at a job, never in the background. The camera is used for clock-in photos and QR codes.

A demo account for each app still has to be created. It must not need an emailed code, and clocking in must work away from the factory or office.
