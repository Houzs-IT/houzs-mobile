# Upload day

One app at a time, in this order: **Houzs ERP**, then Connects, Houzs HR, Hookka Worker, Hookka ERP, The Conts ERP. Houzs Venture is not ready: see its list in store-forms.md. Send the next one only after the one before is approved. The answers behind every step are in [store-forms.md](store-forms.md) and [store-listings.md](store-listings.md).

Build each review copy again in the month of submission (Houzs ERP: on the day itself, and again before day 14 if the review is still open). Demo dates and payslips are counted from the build day.

The Conts ERP: its review note names a chat message in the demo project "Demo home fair". Paste or send the note only once the Conts-ERP demo seed with that message is merged and its engine review copy is rebuilt.

"Owner" = only the owner can do it (accounts, agreements, passwords, keys, the Submit button). "Claude" = can do it, and asks before anything that is sent or published.

The scripts have not met the real App Store Connect or the real pepk yet. Read what each one prints before going on.

## Before the first upload

| # | Who | Step |
| --- | --- | --- |
| 1 | Owner | Both developer accounts verified. Back up the signing folder offline. |
| 2 | Owner | Answer the trader question and, for Hookka, The Conts and Houzs Venture, sign the authorisation letters. |
| 3 | Owner, then Claude | Make the review accounts and demo data (store-forms.md, "Before submitting"). Hookka: build the review copy again. Make new QR pictures if the copy was rebuilt. |
| 4 | Claude | Try every line of the review note on a real iPhone, iPad and Android phone, with the owner's sign-in. |
| 5 | Claude, owner says yes | Merge `feat/shell-1.1` into `main`. The iPhone release runs from `main` only, and until the merge `main` builds version 1.0. |
| 6 | Claude | `node scripts/store-pack.mjs ~/Desktop/上架资料/提交包` |

## Google Play (Houzs ERP first)

| # | Who | Step |
| --- | --- | --- |
| 1 | Claude | Create app: name, English, App, Free. Owner accepts the declarations. |
| 2 | Claude | App signing: leave Google to keep the signing key (the default). |
| 3 | Claude | For an app of another company: send its signed letter with the advance notice form (support.google.com/googleplay/android-developer/contact/adv_note), one form per app, and wait for the answer before sending the app for review. |
| 4 | Claude | Store listing: texts and pictures from `提交包/houzs-erp/google/` (tablet pictures: `tablet-screenshots-9x16`). |
| 5 | Claude | App content: privacy policy, ads (none), app access (instructions from the pack), content rating (`09-content-rating.txt`), target audience 18+, data safety (`08-data-safety.txt`; Houzs ERP also `10-data-safety-detail.txt`), advertising ID (No), financial features (none), precise location declaration. |
| 6 | Owner | Type the review sign-in under App access. |
| 7 | Claude | Countries: Malaysia only. |
| 8 | Claude, owner says yes | Upload `安装包-1.1.0/houzs-erp-1.1.0.aab` (check it is the newest build) to a production release. |
| 9 | Owner | Send for review. |

## Apple (Houzs ERP first)

Once, before the first app:

| # | Who | Step |
| --- | --- | --- |
| A | Owner | Accept the agreements in App Store Connect. Set trader status. |
| B | Owner | Users and Access > Integrations: make an **Admin** API key and download the `.p8` (one download only). |
| C | Owner | `bash scripts/apple-key.sh` to read the plan, then `bash scripts/apple-key.sh --apply`. |

For each app:

| # | Who | Step |
| --- | --- | --- |
| 1 | Owner or Claude | Register the bundle ID (column 2 of `apps.tsv`), then App Store Connect > Apps > + > New App, primary language English. Copy the numeric Apple ID from that app's own record (App Information), not from another app. |
| 2 | Claude, owner says yes | GitHub > Actions > iOS release > the app, upload on; put the Apple ID in `apple_id` if the tool cannot find the app. Run from `main`. Afterwards check that the build shows under TestFlight. |
| 3 | Claude | Plan: `node scripts/apple-metadata.mjs houzs-erp` (environment below). Read it. |
| 4 | Claude, owner says yes | The same with `--apply`. Run it again if a step failed; it repeats safely. |
| 5 | Claude | By hand: App Privacy (`14-app-privacy.txt`) and publish it; turn off Mac and Vision Pro; add the attachments (QR picture, authorisation letter); choose the build. |
| 6 | Owner | Type the review sign-in. Check the version page. |
| 7 | Owner | Submit for review. Release is manual. |
| 8 | Owner, Claude fills it in | The same day: send the [unlisted app request](https://developer.apple.com/contact/request/unlisted-app/). Apple declines it before the app is submitted for review. |
| 9 | Owner | After approval, check that Pricing and Availability says Unlisted, then press release and give staff the link. Never release while it says Public. |

Environment for step 3 (the last four lines are the person App Review can call):

```sh
export ASC_KEY_ID=XXXXXXXXXX
export ASC_ISSUER_ID=the-long-id
export ASC_KEY_FILE=~/.appstoreconnect/private_keys/AuthKey_$ASC_KEY_ID.p8
export REVIEW_FIRST_NAME=... REVIEW_LAST_NAME=...
export REVIEW_PHONE=+60...
export REVIEW_EMAIL=...   # optional, default is the contact email in store-listings.md
```

Record a video from a file button on a real iPhone in Houzs ERP, Hookka ERP, The Conts ERP and Houzs HR before submitting each.
