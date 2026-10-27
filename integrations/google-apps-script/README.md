# Discovery-call inquiries: Google Sheet + email setup

The questionnaire at `/discovery-call/` sends answers to a Google Apps Script
web app (`Code.gs` in this folder). The script saves each inquiry as a row in
the **Website Inquiries** tab of the *Watershell Media — Client Inquiries &
Lead Tracker* workbook and emails a notification. Then the confirmation step shows
the Google Calendar appointment schedule, embedded on the page, so the
visitor can pick a time.

**Until these steps are done, nothing is saved or sent.** The questionnaire
shows a "Development preview: your answers were not sent" notice instead of
claiming success.

No secrets live in the website. The one value the website needs is a public
URL; the notification address lives only in the script's Script properties.

## 1. Add the script to the workbook

1. Open the workbook, signed in to the Watershell Media Google Workspace
   account.
2. **Extensions > Apps Script**. Creating the script from the workbook
   binds it to the workbook, so no spreadsheet ID is needed.
3. Replace the contents of `Code.gs` with this folder's `Code.gs` and save.
4. **Project Settings** (gear icon) **> Script properties > Add script
   property**:
   - `NOTIFY_EMAIL` (required): the address that receives inquiry emails.
   - `SPREADSHEET_ID` (only if the script was created somewhere else, e.g.
     at script.google.com): the long ID in the workbook's address,
     `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`.
   - `SHEET_NAME` (optional): defaults to `Website Inquiries`.
   - `INITIAL_STATUS` (optional): defaults to `New`.

### What the script writes

The script finds each column by its header text (case and spacing ignored),
in a header row within the first 10 rows. If a header it needs is missing or
renamed, it writes nothing, and the website shows "Your answers could not be
sent" with the answers kept. Check **Executions** in Apps Script for the
reason.

| Website Inquiries column | Filled with |
| --- | --- |
| Inquiry ID | New unique ID, e.g. `WSM-20261027-K7Q2` (date + 4 characters, checked against existing IDs) |
| Submission Date | Date and time received (workbook time zone) |
| Full Name, Email, Phone, Business Name | Step A answers |
| Business Description, Website URL, Instagram URL, Facebook URL, Other Social Links | Step B answers (bare addresses get `https://`) |
| Previously Hired Social Media Help? | Yes / No |
| What Worked Well Previously?, What Should Be Different? | Only when the answer above is Yes |
| Business Goals | Chosen goals, comma-separated; "Other: …" includes their text |
| Biggest Social Media Challenge | Step D answer |
| Interested Package | Step E choice ("I'm not sure yet" is saved as `Undecided`) |
| Additional Information | Step F answer |
| Inquiry Status | `New` (or `INITIAL_STATUS`) |
| Discovery Call Date, Notes | **Never written**: yours to fill in |

- **Rows:** a new inquiry goes in the row after the last one that has an
  Inquiry ID, Submission Date or Email. Dropdowns, formatting or notes
  further down don't push it to the bottom, and existing rows are never
  changed. When the tab is full, one row is added (it copies the row
  above's formatting and dropdowns).
- **Cells:** each answer is written to its own cell; nothing else in the row
  is touched. Visitor text is stored as plain text (a hidden leading `'`),
  so it can't become a formula, number, date or TRUE/FALSE.
- **Dropdowns:** if Previously Hired, Interested Package or Inquiry Status
  has a dropdown, the script uses the dropdown's own wording when it
  matches (ignoring case); for example, "New Inquiry" matches the status
  `New`. The Interested Package dropdown's values are Content Blueprint,
  Content Studio, Content Production, Full Service and Undecided. The
  website's "I'm not sure yet" choice is recorded as **Undecided**.
- **Don't** put `ARRAYFORMULA`s in the columns above: a value written into
  their range would break them. Formulas belong in other tabs or columns.
- **Lead Pipeline and Dashboard** are never written. Copy promising
  inquiries into Lead Pipeline yourself (their Inquiry ID can serve as the
  Lead ID), so nothing is duplicated automatically.

## 2. Deploy as a web app

1. **Deploy > New deployment**. Under "Select type", choose **Web app**.
2. Description: `Inquiry form v1`.
3. **Execute as: Me** (the Workspace account). **Who has access: Anyone.**
   "Anyone" is required so website visitors can submit without signing in. The
   script only accepts the questionnaire's fields and validates them.
4. **Deploy**, then **Authorize access** and approve the requested
   permissions (edit spreadsheets, send email as you). Workspace admins
   may need to allow Apps Script for the domain.
5. Copy the **Web app URL**. It ends in `/exec`.
6. Check it: open the URL in a browser. You should see
   `{"ok":true,"service":"watershell-inquiry"}`.

When you change `Code.gs` later, use **Deploy > Manage deployments > Edit
(pencil) > Version: New version** so the URL stays the same.

## 3. Give the website the web app URL

Set `PUBLIC_INQUIRY_ENDPOINT` to the web app URL ending in `/exec` (step 2).

- **Locally:** copy `.env.example` to `.env`, fill it in, then run
  `npm run build`, or restart `npm run dev`.
- **Cloudflare Pages (when connected):** go to **Settings > Environment
  variables** and add it for Production (and Preview if wanted). Then
  redeploy. The value is read at build time, so changing it always needs a
  rebuild.

`npm run build` prints `[discovery-call] Not live yet: …` while the value is
missing or is not an `https://` URL.

The URL is public (it ends up in the page) but stays out of the repository,
like every other environment value: `.env` is gitignored, and the deployed
site gets it from the Cloudflare Pages setting at build time.

**How the website reads the reply:** the form POSTs JSON as `text/plain`, so
the browser sends no CORS preflight. Apps Script answers with a redirect to
`script.googleusercontent.com`, which the browser follows to fetch the JSON.
The form shows the confirmation and calendar only when that JSON says
`"ok": true`. Anything else keeps the visitor on the review step with their
answers, ready to retry: `ok: false`, an HTML page, an error status, a
blocked or failed connection, or no reply within 20 seconds.

## 4. The booking calendar (already set up)

The 30-minute appointment schedule (with Google Meet) is embedded on the
confirmation step. Its URL lives in one place: `src/data/booking.ts`. If you
ever create a new schedule, copy the `src` from Google Calendar's
**Booking page > Share > Website embed** code, and put the part before
`?gv=true` into `BOOKING_PAGE_URL`.

## 5. Test before relying on it

1. Complete the questionnaire on the built site with your own details.
2. The confirmation screen should appear without the development notice,
   with the calendar embedded. Book a test slot and check that it lands in
   Google Calendar with a Meet link (then cancel it).
3. A new row should appear in Website Inquiries with an Inquiry ID, the date
   and status `New`, with Discovery Call Date and Notes empty. An email
   should arrive at `NOTIFY_EMAIL` with the ID in the subject and a link to
   the row. **Reply** should go to the visitor's address.
4. Submit again with the same email within a minute: the form should say to
   wait (rate limit) and keep the answers.
5. Try a value starting with `=` in a text answer: the Sheet should show it
   as text (prefixed with `'`), not run it as a formula.

## What the script protects against

- **Server-side validation:** required fields, email format, length limits,
  and allowed values for the choice questions. Unknown fields are ignored.
- **Honeypot:** a hidden `website_hp` field. Submissions that fill it are
  dropped silently.
- **Rate limit:** one submission per email address per 60 seconds.
- **Cloudflare Turnstile:** every submission needs a token from the
  widget, verified with Cloudflare before anything is saved or emailed (see
  [Spam protection](#spam-protection-cloudflare-turnstile)).
- **Formula injection:** values starting with `=`, `+`, `-` or `@` are saved
  as text.
- **Email safety:** every value is HTML-escaped in the email. The subject
  is one line, and Reply-To is used only for a single plain address (the
  form and the script both reject spaces, commas, quotes and angle brackets
  in the email address).

## Dashboard formulas (Google Sheets)

Formulas exported to Excel can show compatibility placeholders, so check
them in Google Sheets itself. These versions work natively in Google Sheets
and assume the Lead Pipeline column order (C Contact Name, D Business Name,
H Lead Stage, J Last Contact Date, K Next Follow-Up Date, L Next Action,
M Days Since Last Contact, O Outcome). A lead counts as open while its
Outcome is empty; change that test if you close leads through Lead Stage
instead.

- **Days Since Last Contact** (Lead Pipeline `M2`, one formula for the
  whole column; leave M3 and below empty):
  `=ARRAYFORMULA(IF(J2:J="", "", TODAY() - J2:J))`
- **Overdue follow-ups, count:**
  `=COUNTIFS('Lead Pipeline'!K2:K, "<"&TODAY(), 'Lead Pipeline'!O2:O, "")`
  (blank follow-up dates are not counted)
- **Overdue follow-ups, list** (needs empty cells below and to the right):
  `=IFERROR(SORT(FILTER({'Lead Pipeline'!C2:C, 'Lead Pipeline'!D2:D, 'Lead Pipeline'!K2:K, 'Lead Pipeline'!L2:L}, 'Lead Pipeline'!K2:K<>"", 'Lead Pipeline'!K2:K<TODAY(), 'Lead Pipeline'!O2:O=""), 3, TRUE), "No overdue follow-ups")`
  Format the third column as a date. In locales that use a comma as the
  decimal separator, use `;` between arguments and `\` between the `{…}`
  columns.
- **New inquiries waiting:** `=COUNTIF('Website Inquiries'!S2:S, "New")`
- **Total inquiries:** `=COUNTA('Website Inquiries'!A2:A)` (from row 2, so
  the header isn't counted)

## Spam protection: Cloudflare Turnstile

### How it works

1. On the review step the page loads Cloudflare's Turnstile widget (only
   when `PUBLIC_INQUIRY_ENDPOINT` and `PUBLIC_TURNSTILE_SITE_KEY` are both
   set). It is invisible for most visitors and shows a check box only when
   Cloudflare needs one. It produces a one-time token.
2. The form sends the token with the answers as `turnstileToken`.
3. The script (`verifyTurnstile_` in `Code.gs`) sends the token and the
   **secret key** to Cloudflare's Siteverify API. It accepts the inquiry only
   if Cloudflare's reply says `success: true`, the action is
   `discovery_call`, and the hostname the widget was solved on is listed in
   `ALLOWED_HOSTNAMES`. The hostname comes only from Cloudflare's reply,
   never from anything the browser sends.
4. Otherwise it replies `{ "ok": false, "error": "verification" }` and
   nothing is saved or emailed. The visitor sees "We couldn't verify this
   submission. Please try again.", keeps their answers and can retry (the
   widget gets a fresh token; each token works once and expires after
   5 minutes).

The Apps Script URL stays public, but a direct request without a valid
token is rejected. Missing configuration (`TURNSTILE_SECRET_KEY` or
`ALLOWED_HOSTNAMES`) rejects every submission (fail closed). Turnstile is
free; no Cloudflare website, DNS or domain is needed.

### Settings

| Where | Setting | Value |
| --- | --- | --- |
| Cloudflare dashboard > Turnstile > **Add widget** | Widget mode | **Managed** |
| | Hostnames | The exact hostnames the form runs on (see [Codespaces hostname](#when-the-codespaces-hostname-changes)); later `watershellmedia.co` |
| | Gives you | a **site key** (public) and a **secret key** (private) |
| GitHub > repository Settings > Secrets and variables > **Codespaces** | `PUBLIC_TURNSTILE_SITE_KEY` | the site key |
| Apps Script > Project Settings > **Script properties** | `TURNSTILE_SECRET_KEY` | the secret key (only ever here) |
| | `ALLOWED_HOSTNAMES` | the same hostnames as the widget, comma-separated, e.g. `friendly-space-abc123-4321.app.github.dev` |
| Cloudflare Pages (later, when the site is hosted) | `PUBLIC_TURNSTILE_SITE_KEY` | the site key |

Never put the secret key in GitHub, a Codespaces secret, `.env` or the
website: it belongs only in the Apps Script's Script properties.

### Order of operations

The deployed script version decides whether tokens are required. The
website change is safe on its own: the current script ignores the extra
token, so the form keeps working until step 5.

1. **Cloudflare:** create the widget (Managed) with your current Codespaces
   hostname. Copy the site key and the secret key.
2. **GitHub:** add the Codespaces secret `PUBLIC_TURNSTILE_SITE_KEY`. In the
   Codespace, run **Rebuild Container** (Command Palette) so the site is
   rebuilt with the key. The review step no longer shows the "spam
   protection isn't set up" notice. Submissions now carry a token, and the
   current script still accepts them.
3. **Apps Script:** add the Script properties `TURNSTILE_SECRET_KEY` and
   `ALLOWED_HOSTNAMES`. The deployed version doesn't read them yet, so this
   changes nothing.
4. **Apps Script:** replace `Code.gs` with this folder's version and
   **Save**. Saving does not change the live web app; it keeps running the
   deployed version.
5. **⚠ From this step on, tokens are required.** **Deploy > Manage
   deployments > Edit (pencil) > Version: New version > Deploy.** Approve
   the new permission ("Connect to an external service", used for
   Siteverify). The `/exec` URL stays the same.
6. **Test** in the Codespace:
   - One real submission: the row and the email arrive, then delete the
     test row.
   - One rejection, which sends nothing: set the Codespaces secret
     `PUBLIC_TURNSTILE_SITE_KEY` to Cloudflare's always-fail test key
     `2x00000000000000000000AB`, rebuild the container and submit. Expect
     "We couldn't verify this submission. Please try again." with no row and
     no email. Then set the real site key back and rebuild.
   - If anything fails, check **Executions** in Apps Script; the script logs
     the reason (never the token or the secret).

### When the Codespaces hostname changes

Each new Codespace has a new address, such as
`https://friendly-space-abc123-4321.app.github.dev/`. Its hostname is that
address without `https://` and without any path. Before testing in a new
Codespace:

1. Cloudflare > Turnstile > your widget > **Hostname management**: add the
   new hostname.
2. Apps Script > Script properties > `ALLOWED_HOSTNAMES`: add the same
   hostname (comma-separated). This takes effect immediately; no redeploy.
3. When you're done with the old Codespace, remove its hostname from both.

Always add exact hostnames. Never add `app.github.dev` itself: that would let
anyone's Codespace use your widget. Until a new hostname is in both lists,
submissions from it get the verification message; nothing is saved.

At launch, add `watershellmedia.co` (and `www.watershellmedia.co` if used)
to both lists and remove the Codespaces hostnames.

### Rollback

- **Stop requiring tokens:** Apps Script > **Deploy > Manage deployments >
  Edit > Version:** choose the previous version > **Deploy**. Same URL;
  takes effect immediately. The website needs no change (the previous
  script ignores tokens).
- **Remove the widget from the website:** delete the Codespaces secret
  `PUBLIC_TURNSTILE_SITE_KEY` and rebuild the container. Do this **only
  after** the rollback above; with the new script deployed, submissions
  without a token are all rejected.
- Don't roll back by deleting `TURNSTILE_SECRET_KEY` or `ALLOWED_HOSTNAMES`:
  the new script then rejects everything (fail closed).

### Limits

- Apps Script can't see the visitor's IP address, so it isn't sent to
  Siteverify and there is no per-IP limit.
- Rejected requests still count as Apps Script executions. Requests that
  carry a token-like value also use a Siteverify call from the daily
  `UrlFetchApp` quota (about 20,000 a day on a consumer account, 100,000 on
  Workspace). If spam ever threatens that, the next step is a small
  Cloudflare proxy in front of the script.
- Cloudflare processes visitor signals for Turnstile; mention it in the
  privacy policy.

## Recommended before public launch

- **Privacy policy:** publish one (mentioning Cloudflare Turnstile) and
  replace the placeholder link on the review step.
- **Content Security Policy:** if a CSP is added to `public/_headers`, allow
  `connect-src https://script.google.com https://script.googleusercontent.com`,
  `frame-src https://calendar.google.com https://challenges.cloudflare.com`
  and `script-src https://challenges.cloudflare.com`.
- **Daily email quota:** consumer Gmail sends about 100 emails a day from
  Apps Script, Workspace about 1,500. That is plenty for inquiries.
