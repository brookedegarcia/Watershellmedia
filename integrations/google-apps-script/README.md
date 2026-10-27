# Discovery-call inquiries: Google Sheet + email setup

The questionnaire at `/discovery-call/` sends answers to a Google Apps Script
web app (`Code.gs` in this folder). The script saves each inquiry as a row in
a Google Sheet and emails a notification. Then the confirmation step shows
the Google Calendar appointment schedule, embedded on the page, so the
visitor can pick a time.

**Until these steps are done, nothing is saved or sent.** The questionnaire
shows a "Development preview: your answers were not sent" notice instead of
claiming success.

No secrets live in the website. The one value the website needs is a public
URL; the notification address lives only in the script's Script properties.

## 1. Create the Sheet and the script

1. Signed in to the Watershell Media Google Workspace account, create a new
   Google Sheet, e.g. "Watershell Media – Discovery-call inquiries".
2. In the Sheet: **Extensions > Apps Script**.
3. Replace the contents of `Code.gs` with this folder's `Code.gs` and save.
4. **Project Settings** (gear icon) **> Script properties > Add script
   property**:
   - `NOTIFY_EMAIL`: the address that should receive inquiry emails.
   - `SHEET_NAME` (optional): tab name; defaults to `Inquiries`. The tab and
     its header row are created on the first submission.

## 2. Deploy as a web app

1. **Deploy > New deployment**. Under "Select type", choose **Web app**.
2. Description: `Inquiry form v1`.
3. **Execute as: Me** (the Workspace account). **Who has access: Anyone.**
   "Anyone" is required so website visitors can submit without signing in. The
   script only accepts the questionnaire's fields and validates them.
4. **Deploy**, then **Authorize access** and approve the requested
   permissions (edit this spreadsheet, send email as you). Workspace admins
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
3. A new row should appear in the Sheet, and an email should arrive at
   `NOTIFY_EMAIL`. **Reply** should go to the visitor's address.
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
- **Formula injection:** values starting with `=`, `+`, `-` or `@` are saved
  as text.
- **Email safety:** every value is HTML-escaped in the email.

## Recommended before public launch

- **Cloudflare Turnstile** (CLAUDE.md requires it): add the widget to the
  review step, send its token with the answers, and verify it in `doPost`
  with `UrlFetchApp` against
  `https://challenges.cloudflare.com/turnstile/v0/siteverify`. Store the
  secret key as a Script property (`TURNSTILE_SECRET`), never in the repo.
  Put the public site key in a `PUBLIC_TURNSTILE_SITE_KEY` build variable.
- **Privacy policy:** publish one and replace the placeholder link on the
  review step.
- **Content Security Policy:** if a CSP is added to `public/_headers`, allow
  `connect-src https://script.google.com https://script.googleusercontent.com`
  and `frame-src https://calendar.google.com` (the embedded scheduler).
- **Daily email quota:** consumer Gmail sends about 100 emails a day from
  Apps Script, Workspace about 1,500. That is plenty for inquiries.
