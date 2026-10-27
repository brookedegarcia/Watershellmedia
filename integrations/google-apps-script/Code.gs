/**
 * Watershell Media: discovery-call inquiry receiver (Google Apps Script).
 *
 * Paste into Extensions > Apps Script of the Google Sheet that should hold
 * inquiries, then deploy as a web app (see README.md in this folder).
 *
 * What it does:
 * - Accepts the questionnaire's JSON (sent as text/plain to avoid a CORS
 *   preflight, which Apps Script cannot answer).
 * - Validates every field on the server: required fields, types, lengths
 *   and allowed values. Unknown fields are ignored.
 * - Drops honeypot submissions silently and rate-limits repeat senders.
 * - Guards against spreadsheet formula injection.
 * - Appends one row to the "Inquiries" sheet and emails the owner.
 * - Replies { ok: true } or { ok: false, error: "<code>" }.
 *
 * Configuration lives in Project Settings > Script properties, never in
 * this file or the website repository:
 * - NOTIFY_EMAIL (required): where notifications go.
 * - SHEET_NAME (optional): defaults to "Inquiries".
 *
 * Keep the allowed values below in sync with src/data/inquiry.ts.
 */

var SUPPORT_OPTIONS = {
  'content-blueprint': 'Content Blueprint',
  'content-studio': 'Content Studio',
  'content-production': 'Content Production',
  'full-service': 'Full Service',
  'not-sure': "I'm not sure yet; I'd like guidance",
};

var GOAL_OPTIONS = {
  leads: 'Generate leads or inquiries',
  awareness: 'Increase brand awareness',
  consistency: 'Post consistently',
  showcase: 'Showcase products or services',
  engagement: 'Create more engaging content',
  time: 'Save time managing social media',
  other: 'Other',
};

// Field name -> [label, max length, required]. URL limits allow for the
// "https://" the form adds to bare addresses.
var TEXT_FIELDS = {
  fullName: ['Full name', 120, true],
  email: ['Email address', 254, true],
  phone: ['Phone number', 40, false],
  businessName: ['Business name', 160, false],
  businessDescription: ['What the business does', 500, true],
  website: ['Website', 320, false],
  instagram: ['Instagram', 320, false],
  facebook: ['Facebook', 320, false],
  otherProfiles: ['Other profiles', 1000, false],
  workedWell: ['What worked well', 1000, false],
  differentThisTime: ['What should be different this time', 1000, false],
  goalOther: ['Other goal', 300, false],
  challenge: ['Biggest challenge', 1000, false],
  additionalInfo: ['Anything else', 2000, false],
};

var URL_FIELDS = ['website', 'instagram', 'facebook'];
var COLUMNS = [
  'Received',
  'Full name',
  'Email',
  'Phone',
  'Business name',
  'What the business does',
  'Website',
  'Instagram',
  'Facebook',
  'Other profiles',
  'Hired someone before',
  'What worked well',
  'What should be different',
  'Goals',
  'Other goal',
  'Biggest challenge',
  'Type of support',
  'Anything else',
  'Came from',
  'Seconds to complete',
];

var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var MAX_BODY = 20000;
var RATE_LIMIT_SECONDS = 60;

/** Health check: open the /exec URL in a browser to confirm the deployment. */
function doGet() {
  return json_({ ok: true, service: 'watershell-inquiry' });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > MAX_BODY) return json_({ ok: false, error: 'invalid' });

    var input;
    try {
      input = JSON.parse(raw);
    } catch (err) {
      return json_({ ok: false, error: 'invalid' });
    }
    if (!input || typeof input !== 'object') return json_({ ok: false, error: 'invalid' });

    // Honeypot: pretend success so bots learn nothing.
    if (str_(input.website_hp)) return json_({ ok: true });

    var result = validate_(input);
    if (!result.ok) return json_({ ok: false, error: 'invalid', fields: result.fields });
    var data = result.data;

    // Rate limit by email address (Apps Script cannot see the visitor's IP).
    var cache = CacheService.getScriptCache();
    var rateKey = 'rate:' + Utilities.base64EncodeWebSafe(data.email.toLowerCase());
    if (cache.get(rateKey)) return json_({ ok: false, error: 'rate_limited' });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      appendRow_(data);
    } finally {
      lock.releaseLock();
    }
    cache.put(rateKey, '1', RATE_LIMIT_SECONDS);

    // The row is saved; a mail failure should not make the visitor retry.
    try {
      notify_(data);
    } catch (mailError) {
      console.error('Notification email failed: ' + mailError);
    }

    return json_({ ok: true });
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: 'server' });
  }
}

// ---------- Validation ----------

function validate_(input) {
  var data = {};
  var bad = [];

  Object.keys(TEXT_FIELDS).forEach(function (name) {
    var spec = TEXT_FIELDS[name];
    var value = str_(input[name]);
    if (value.length > spec[1]) bad.push(name);
    else if (spec[2] && !value) bad.push(name);
    data[name] = value;
  });

  if (data.email && !EMAIL_PATTERN.test(data.email)) bad.push('email');

  URL_FIELDS.forEach(function (name) {
    var value = data[name];
    if (!value) return;
    if (!/^https?:\/\//i.test(value)) value = 'https://' + value;
    if (!/^https?:\/\/[^\s\/]+\.[^\s\/]+/i.test(value)) bad.push(name);
    data[name] = value;
  });

  var hired = str_(input.hiredBefore);
  if (hired !== 'yes' && hired !== 'no') bad.push('hiredBefore');
  data.hiredBefore = hired;
  if (hired !== 'yes') {
    data.workedWell = '';
    data.differentThisTime = '';
  }

  var goals = Array.isArray(input.goals) ? input.goals : [];
  data.goals = [];
  goals.forEach(function (goal) {
    goal = str_(goal);
    if (GOAL_OPTIONS.hasOwnProperty(goal) && data.goals.indexOf(goal) === -1) data.goals.push(goal);
    else bad.push('goals');
  });
  if (!data.goals.length) bad.push('goals');
  if (data.goals.indexOf('other') === -1) data.goalOther = '';

  var support = str_(input.supportType);
  if (!SUPPORT_OPTIONS.hasOwnProperty(support)) bad.push('supportType');
  data.supportType = support;

  // Context (informational only; never trusted for anything).
  var source = str_(input.source);
  data.source = SUPPORT_OPTIONS.hasOwnProperty(source) ? 'Package button: ' + SUPPORT_OPTIONS[source] : 'Website';
  var elapsed = Number(input.elapsedSeconds);
  data.elapsedSeconds = isFinite(elapsed) && elapsed >= 0 && elapsed < 86400 ? Math.round(elapsed) : '';

  return bad.length ? { ok: false, fields: unique_(bad) } : { ok: true, data: data };
}

// ---------- Sheet ----------

function appendRow_(d) {
  var name = PropertiesService.getScriptProperties().getProperty('SHEET_NAME') || 'Inquiries';
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS);
    sheet.setFrozenRows(1);
  }
  var row = [
    new Date(),
    d.fullName,
    d.email,
    d.phone,
    d.businessName,
    d.businessDescription,
    d.website,
    d.instagram,
    d.facebook,
    d.otherProfiles,
    d.hiredBefore === 'yes' ? 'Yes' : 'No',
    d.workedWell,
    d.differentThisTime,
    d.goals.map(function (g) { return GOAL_OPTIONS[g]; }).join(', '),
    d.goalOther,
    d.challenge,
    SUPPORT_OPTIONS[d.supportType],
    d.additionalInfo,
    d.source,
    d.elapsedSeconds,
  ];
  // Every visitor-supplied value goes through safeCell_ (formula injection).
  sheet.appendRow(row.map(function (value, i) { return i === 0 || i === 19 ? value : safeCell_(value); }));
}

/** Prefix values a spreadsheet would treat as a formula. */
function safeCell_(value) {
  var text = String(value == null ? '' : value);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

// ---------- Email ----------

function notify_(d) {
  var to = PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL');
  if (!to) throw new Error('NOTIFY_EMAIL script property is not set.');

  var rows = [
    ['Name', d.fullName],
    ['Email', d.email],
    ['Phone', d.phone],
    ['Business', d.businessName],
    ['What the business does', d.businessDescription],
    ['Website', d.website],
    ['Instagram', d.instagram],
    ['Facebook', d.facebook],
    ['Other profiles', d.otherProfiles],
    ['Hired someone before', d.hiredBefore === 'yes' ? 'Yes' : 'No'],
    ['What worked well', d.workedWell],
    ['What should be different', d.differentThisTime],
    ['Goals', d.goals.map(function (g) { return GOAL_OPTIONS[g]; }).join(', ')],
    ['Other goal', d.goalOther],
    ['Biggest challenge', d.challenge],
    ['Type of support', SUPPORT_OPTIONS[d.supportType]],
    ['Anything else', d.additionalInfo],
    ['Came from', d.source],
  ].filter(function (r) { return r[1]; });

  var plain = rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n\n');
  var html =
    '<table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">' +
    rows
      .map(function (r) {
        return (
          '<tr><th align="left" valign="top" style="color:#40484E;font-weight:normal">' + escape_(r[0]) +
          '</th><td style="white-space:pre-wrap">' + escape_(r[1]) + '</td></tr>'
        );
      })
      .join('') +
    '</table><p style="font-family:sans-serif;font-size:12px;color:#40484E">' +
    'The visitor was sent to the booking page next. Check Google Calendar for their appointment.</p>';

  MailApp.sendEmail({
    to: to,
    replyTo: d.email,
    subject: 'New discovery-call inquiry: ' + oneLine_(d.businessName || d.fullName),
    body: plain,
    htmlBody: html,
    name: 'Watershell Media website',
  });
}

// ---------- Helpers ----------

function str_(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function escape_(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function oneLine_(text) {
  return String(text).replace(/[\r\n]+/g, ' ').slice(0, 80);
}

function unique_(list) {
  return list.filter(function (item, i) { return list.indexOf(item) === i; });
}

function json_(object) {
  return ContentService.createTextOutput(JSON.stringify(object)).setMimeType(ContentService.MimeType.JSON);
}
