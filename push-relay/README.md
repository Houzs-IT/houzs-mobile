# houzs-push: one sender for phone alerts

A small Cloudflare Worker. The five systems ask it to alert a phone; it is the only
place that holds the Google and Apple keys. It keeps no list of people or phones.
The only thing it stores is how many alerts each system has sent today.

**It is off.** Nothing in this repository deploys it, and without its keys it refuses
every call. None of the five systems calls it yet.

## What the owner does, once

Never paste any of these keys into a chat, an email or this repository.

1. **Cloudflare.** Pick the account this will live in. It needs the **Workers Paid**
   plan (about US$5 a month per account). The free plan stops a Worker after 50 calls
   out and very little computing time, so large sends would be cut off.
2. **Google (Android).** At console.firebase.google.com, signed in with the company
   Google account, create one project with Analytics turned off. Add the six Android
   apps by package name: `com.hookka.worker`, `com.hookka.erp`,
   `com.houzscentury.erp`, `com.theconts.erp`, `com.houzscentury.hr`,
   `com.houzscentury.connect`. Keep the `google-services.json` it gives you in the
   private signing folder (the app builds need it, this Worker does not). Then
   *Project settings > Service accounts > Generate new private key*. That file is the
   sending key.
3. **Apple (iPhone).** In the Apple Developer account turn on *Push Notifications*
   for each of the six App IDs (same names as above). Under *Keys*, create one key
   with Apple Push Notifications service, for **Production**, for the whole team.
   Download the `.p8` file (Apple allows this once). Note the Key ID and the Team ID.
4. **Publish the Worker.** On a computer signed in to that Cloudflare account, in the
   `push-relay` folder:

   ```sh
   npx wrangler deploy
   npx wrangler secret put FCM_SERVICE_ACCOUNT < /path/to/the-google-key.json
   npx wrangler secret put APNS_PRIVATE_KEY   < /path/to/AuthKey_XXXX.p8
   npx wrangler secret put APNS_KEY_ID
   npx wrangler secret put APNS_TEAM_ID
   ```

   The first command prints the Worker's web address.
5. **One password per system.** Make five different long random values
   (`openssl rand -hex 32`). Each goes in two places: here, and as a secret in that
   system.

   | system | secret name here | may alert |
   |---|---|---|
   | Hookka | `CALLER_KEY_HOOKKA` | Hookka Worker, Hookka ERP |
   | Houzs ERP | `CALLER_KEY_HOUZS_ERP` | Houzs ERP |
   | The Conts | `CALLER_KEY_CONTS` | The Conts ERP |
   | HRMS | `CALLER_KEY_HRMS` | Houzs HR |
   | Connect | `CALLER_KEY_CONNECT` | Connects |

   A value shorter than 32 characters, or the same value used twice, counts as not set.
6. **Check.** Ask `GET /status` with one system's key. `android` and `ios` should both
   say `true`. That means the keys are present and readable, not that Google or Apple
   have accepted them: only a first alert to a real phone shows that.

To switch it off again, delete the secrets or delete the Worker.

## What the five systems call

Every call carries `Authorization: Bearer <that system's key>`.

### `POST /send`

```json
{
  "app": "com.hookka.worker",
  "type": "leave_answer",
  "ref": "notice-812",
  "collapse": "notice-812",
  "messages": [
    { "token": "<phone token>", "platform": "android", "lang": "ms" },
    { "token": "<phone token>", "platform": "ios", "lang": "zh" }
  ]
}
```

- `app`: one of the caller's own apps.
- `type`: one name from the list below. There is no way to send your own words; any
  other field is ignored.
- `ref`, `collapse` (optional): 1 to 64 letters, digits or `_ . : -`. An internal id
  only. Never a name, phone number, plate number or amount. A second alert with the
  same `collapse` replaces the first on the phone.
- `messages`: 1 to 100. Split longer lists. `platform` is `android` or `ios`.
  `lang` is `en`, `ms`, `zh`, `my`, `bn` or `ne`; anything else reads in English.

The app receives `type` and `ref`, and maps them to one of its own pages.

The answer has one result per message, in the same order:

```json
{ "results": [ { "status": "sent" }, { "status": "failed", "reason": "temporary" } ] }
```

| result | meaning | what the system does |
|---|---|---|
| `sent` | Google or Apple accepted it. Not proof that the phone showed it. | Nothing. |
| `dead` | Google said `UNREGISTERED`, or Apple answered 410. | Delete that phone's row. If every message of a batch of several comes back `dead`, delete nothing and report a set-up fault. |
| `not_configured` | The key for that platform is missing or unreadable, or the daily counter is not there. | Change nothing. Say alerts are not available. |
| `failed` `token_rejected` | This token was refused. A wrong setting on our side can look the same. | Keep the row. Disable it (do not delete) after 3 such failures on different days. |
| `failed` `temporary` | Busy, down, timed out or unreachable. | Keep the row. |
| `failed` `setup` | Google or Apple refused our key or settings. | Keep the row. Show a set-up fault on the health page. |
| `failed` `daily_limit` | This system used up today's allowance. | Keep the row. Show it on the health page. |

If every message in a batch fails the same way, treat it as a set-up fault and change
no rows. The relay never retries by itself.

A request that is wrong as a whole gets `{ "error": "..." }`: 400 `bad_json`,
`unknown_type`, `bad_ref`, `bad_messages`; 401 `unauthorized`; 403 `app_not_allowed`;
404 `not_found`; 413 `too_large`; 500 `internal`; 503 `not_configured` (no usable
caller key at all).

**Timing.** Messages go out six at a time, and each call to Google or Apple is cut off
after 5 seconds, so a batch of 100 can take about 90 seconds when a provider is stuck.
Do not make a person wait on it. A Cloudflare Worker that calls this from `waitUntil`
has only 30 seconds after its own answer, so send smaller batches there or use a queue.
If the call itself times out, count it as `temporary`.

### `GET /status`

```json
{ "ready": { "android": true, "ios": false }, "apps": ["com.hookka.worker", "com.hookka.erp"], "daily": { "used": 12, "limit": 5000 } }
```

A system should offer "turn on phone alerts" for a platform only when `ready` is true
(it may remember the answer for about 5 minutes). `daily` is `null` if the counter
cannot be read.

### Daily allowance

5000 messages per system per day, counted when they are about to be sent, whether or
not they then succeed. It starts again at midnight Malaysia time. To change it, edit
`DAILY_LIMIT` in `wrangler.jsonc` and deploy again.

## The alert types

| type | English words on the lock screen |
|---|---|
| `leave_answer` | Leave: you have an answer |
| `time_answer` | Time record: you have an answer |
| `claim_answer` | Claim: you have an answer |
| `overtime_answer` | Overtime: you have an answer |
| `attendance_answer` | Attendance: you have an answer |
| `request_answer` | Your request has an answer |
| `leave_request` | A leave request is waiting for you |
| `time_request` | A time change request is waiting for you |
| `approval_request` | New approval waiting |
| `approval_answer` | Approval: you have an answer |
| `announcement` | New announcement |
| `clock_in` | Remember to clock in |
| `clock_out` | Remember to clock out |
| `job_assigned` | New job for you |
| `passkey_today` | A pass key is needed today |
| `delivery_problem` | A delivery has a problem |
| `vehicle_breakdown` | A vehicle breakdown was reported |
| `vehicle_reminder` | A vehicle document needs attention |
| `customer_message` | New customer message |
| `mention` | A colleague mentioned you |
| `pin_changed` | Your PIN was changed. If this was not you, tell your supervisor or HR now. |
| `phone_changed` | Your phone number on record was changed. If this was not you, tell HR now. |
| `security_notice` | A sign-in security notice needs your attention |

The words are in `src/types.js`, in English, Malay, Chinese, Burmese (Unicode), Bengali
and Nepali. **Only the English has been checked. Every other language still needs a
native speaker to read it** before anyone relies on it. A new type means editing that
file and deploying again.

## Tests

`npm test` (Node 22, nothing to install). Google and Apple are stand-ins that check the
signatures with matching keys made during the run.

**Not tested:** real Google, real Apple, a real phone, and a deployed Worker. In
particular, that Cloudflare's connection to Apple is accepted (Apple requires HTTP/2)
is expected but unproven until the first real iPhone alert.
