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
 * - Requires a Cloudflare Turnstile token and verifies it with Cloudflare
 *   (Siteverify) before anything is saved or emailed. See verifyTurnstile_.
 * - Guards against spreadsheet formula injection.
 * - Adds one row to the "Website Inquiries" tab of the Client Inquiries &
 *   Lead Tracker workbook, then emails the owner.
 * - Replies { ok: true } or { ok: false, error: "<code>" }, where <code> is
 *   "invalid", "rate_limited", "verification" or "server".
 *
 * Writing to the sheet (see writeInquiry_):
 * - Columns are found by their header text, not position, so reordering or
 *   adding columns can't misplace answers. Missing headers stop the write.
 * - Only the website's columns are written. "Discovery Call Date" and
 *   "Notes" (and any other column) are never touched.
 * - The new row goes after the last row that has an Inquiry ID, Submission
 *   Date or Email, so pre-filled dropdowns or formulas further down never
 *   push it to the bottom, and existing rows are never overwritten.
 * - Nothing is written to "Lead Pipeline" or "Dashboard".
 *
 * Configuration lives in Project Settings > Script properties, never in
 * this file or the website repository:
 * - NOTIFY_EMAIL (required): where notifications go.
 * - SPREADSHEET_ID (optional): only needed if this script is NOT created
 *   from the workbook's own Extensions > Apps Script menu.
 * - SHEET_NAME (optional): defaults to "Website Inquiries".
 * - INITIAL_STATUS (optional): defaults to "New".
 * - TURNSTILE_SECRET_KEY (required): the Turnstile widget's secret key.
 * - ALLOWED_HOSTNAMES (required): comma-separated website hostnames the
 *   widget may be used on, e.g. "watershellmedia.co" or the exact Codespaces
 *   preview hostname. Compared with the hostname Cloudflare reports.
 * Without the last two, every submission is rejected (fail closed).
 *
 * Keep the allowed values below in sync with src/data/inquiry.ts.
 */

// Website value -> the workbook's Interested Package dropdown values (exact).
// The form shows "I'm not sure yet / I'd like guidance" for not-sure; the
// workbook records it as "Undecided".
var SUPPORT_OPTIONS = {
  'content-blueprint': 'Content Blueprint',
  'content-studio': 'Content Studio',
  'content-production': 'Content Production',
  'full-service': 'Full Service',
  'not-sure': 'Undecided',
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

// Website Inquiries headers the script fills, matched by text (case and
// spacing ignored). The workbook's other headers ("Discovery Call Date",
// "Notes") are left for the owner.
var COLUMNS = {
  id: 'Inquiry ID',
  date: 'Submission Date',
  fullName: 'Full Name',
  email: 'Email',
  phone: 'Phone',
  businessName: 'Business Name',
  businessDescription: 'Business Description',
  website: 'Website URL',
  instagram: 'Instagram URL',
  facebook: 'Facebook URL',
  otherProfiles: 'Other Social Links',
  hiredBefore: 'Previously Hired Social Media Help?',
  workedWell: 'What Worked Well Previously?',
  differentThisTime: 'What Should Be Different?',
  goals: 'Business Goals',
  challenge: 'Biggest Social Media Challenge',
  supportType: 'Interested Package',
  additionalInfo: 'Additional Information',
  status: 'Inquiry Status',
};

// Columns that locate the last real inquiry (only the script fills them).
var KEY_COLUMNS = ['id', 'date', 'email'];

// Free-text answers: stored as plain text so Sheets never reads them as
// formulas, numbers, dates or TRUE/FALSE (e.g. phone "0123", "3/4").
var TEXT_COLUMNS = [
  'fullName', 'email', 'phone', 'businessName', 'businessDescription', 'website', 'instagram',
  'facebook', 'otherProfiles', 'workedWell', 'differentThisTime', 'goals', 'challenge', 'additionalInfo',
];

// Letters, digits and the usual punctuation only: no spaces, commas, angle
// brackets or quotes, so the address is safe to use as the email Reply-To.
var EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
var MAX_BODY = 20000;
var RATE_LIMIT_SECONDS = 60;

// Turnstile: must match the widget's `action` in src/pages/discovery-call.astro.
var TURNSTILE_ACTION = 'discovery_call';
var SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
var MAX_TOKEN_LENGTH = 2048; // Cloudflare's documented maximum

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

    // Cheap checks first, so junk never costs a call to Cloudflare.
    var token = typeof input.turnstileToken === 'string' ? input.turnstileToken : '';
    if (!token || token.length > MAX_TOKEN_LENGTH) return json_({ ok: false, error: 'verification' });

    // Rate limit by email address (Apps Script cannot see the visitor's IP).
    var cache = CacheService.getScriptCache();
    var rateKey = 'rate:' + Utilities.base64EncodeWebSafe(data.email.toLowerCase());
    if (cache.get(rateKey)) return json_({ ok: false, error: 'rate_limited' });

    // Nothing is saved or emailed unless Cloudflare confirms the token.
    var verdict = verifyTurnstile_(token);
    if (verdict !== 'ok') return json_({ ok: false, error: verdict });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    var saved;
    try {
      saved = writeInquiry_(data);
    } finally {
      lock.releaseLock();
    }
    cache.put(rateKey, '1', RATE_LIMIT_SECONDS);

    // The row is saved; a mail failure should not make the visitor retry.
    try {
      notify_(data, saved);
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

  // Context for the email only (no column in the workbook; never trusted).
  var source = str_(input.source);
  data.source = SUPPORT_OPTIONS.hasOwnProperty(source) ? 'Package button: ' + SUPPORT_OPTIONS[source] : 'Website';

  return bad.length ? { ok: false, fields: unique_(bad) } : { ok: true, data: data };
}

// ---------- Turnstile ----------

/**
 * Verifies a Turnstile token with Cloudflare's Siteverify API. Returns 'ok',
 * 'verification' (token rejected or Cloudflare unreachable) or 'server'
 * (this script is missing its configuration). Fails closed in every case.
 *
 * Only Cloudflare's own response is trusted: success, the action the widget
 * was rendered with, and the hostname the widget was solved on. Nothing the
 * browser sends (such as the page address) is used for this decision.
 * Tokens are single-use and expire after 300 seconds; Siteverify rejects
 * reused or expired ones ("timeout-or-duplicate").
 */
function verifyTurnstile_(token) {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('TURNSTILE_SECRET_KEY');
  var allowed = (props.getProperty('ALLOWED_HOSTNAMES') || '')
    .split(',')
    .map(function (h) { return h.trim().toLowerCase(); })
    .filter(function (h) { return h; });
  if (!secret || !allowed.length) {
    console.error('Turnstile is not configured: set TURNSTILE_SECRET_KEY and ALLOWED_HOSTNAMES.');
    return 'server';
  }

  var outcome;
  try {
    var response = UrlFetchApp.fetch(SITEVERIFY_URL, {
      method: 'post',
      payload: { secret: secret, response: token, idempotency_key: Utilities.getUuid() },
      muteHttpExceptions: true,
    });
    if (response.getResponseCode() !== 200) {
      console.error('Siteverify HTTP ' + response.getResponseCode());
      return 'verification';
    }
    outcome = JSON.parse(response.getContentText());
  } catch (error) {
    console.error('Siteverify request failed: ' + error);
    return 'verification';
  }

  if (!outcome || outcome.success !== true) {
    console.error('Turnstile rejected: ' + JSON.stringify((outcome && outcome['error-codes']) || []));
    return 'verification';
  }
  if (outcome.action !== TURNSTILE_ACTION) {
    console.error('Turnstile action mismatch: ' + outcome.action);
    return 'verification';
  }
  var hostname = String(outcome.hostname || '').toLowerCase();
  if (allowed.indexOf(hostname) === -1) {
    console.error('Turnstile hostname not allowed: ' + hostname);
    return 'verification';
  }
  return 'ok';
}

// ---------- Sheet ----------

function openSheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SPREADSHEET_ID');
  var spreadsheet = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error('No spreadsheet: bind the script to the workbook or set SPREADSHEET_ID.');
  var name = props.getProperty('SHEET_NAME') || 'Website Inquiries';
  var sheet = spreadsheet.getSheetByName(name);
  if (!sheet) throw new Error('Tab "' + name + '" not found.');
  return { spreadsheet: spreadsheet, sheet: sheet };
}

/** Normalise header text for matching: case, spaces and line breaks ignored. */
function headerKey_(text) {
  return String(text).replace(/\s+/g, ' ').trim().toLowerCase();
}

/** Finds the header row (within the first 10 rows) and each column's index. */
function locateColumns_(sheet) {
  var width = sheet.getLastColumn();
  var depth = Math.min(10, sheet.getMaxRows());
  if (!width) throw new Error('The inquiries tab has no header row.');
  var top = sheet.getRange(1, 1, depth, width).getDisplayValues();
  for (var r = 0; r < top.length; r++) {
    var keys = top[r].map(headerKey_);
    if (keys.indexOf(headerKey_(COLUMNS.id)) === -1 || keys.indexOf(headerKey_(COLUMNS.email)) === -1) continue;
    var columns = {};
    var missing = [];
    Object.keys(COLUMNS).forEach(function (field) {
      var index = keys.indexOf(headerKey_(COLUMNS[field]));
      if (index === -1) missing.push(COLUMNS[field]);
      else columns[field] = index + 1;
    });
    if (missing.length) throw new Error('Missing headers in the inquiries tab: ' + missing.join(', '));
    return { headerRow: r + 1, columns: columns };
  }
  throw new Error('Header row with "Inquiry ID" and "Email" not found in the first 10 rows.');
}

/** Row after the last real inquiry, judged by the script-owned key columns. */
function nextRow_(sheet, layout) {
  var first = layout.headerRow + 1;
  var count = sheet.getMaxRows() - layout.headerRow;
  var last = layout.headerRow;
  if (count > 0) {
    KEY_COLUMNS.forEach(function (field) {
      var values = sheet.getRange(first, layout.columns[field], count, 1).getValues();
      for (var i = values.length - 1; i >= 0; i--) {
        if (values[i][0] !== '' && values[i][0] !== null) {
          last = Math.max(last, first + i);
          break;
        }
      }
    });
  }
  var row = last + 1;
  if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1); // keeps formatting and dropdowns
  return row;
}

/** Inquiry ID like WSM-20261027-K7Q2, checked against existing IDs. */
function newInquiryId_(sheet, layout, timeZone, now) {
  var count = Math.max(sheet.getMaxRows() - layout.headerRow, 1);
  var existing = sheet
    .getRange(layout.headerRow + 1, layout.columns.id, count, 1)
    .getDisplayValues()
    .map(function (r) { return r[0]; });
  var prefix = 'WSM-' + Utilities.formatDate(now, timeZone, 'yyyyMMdd') + '-';
  var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no look-alikes (0/O, 1/I)
  for (var attempt = 0; attempt < 20; attempt++) {
    var suffix = '';
    for (var i = 0; i < 4; i++) suffix += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    if (existing.indexOf(prefix + suffix) === -1) return prefix + suffix;
  }
  throw new Error('Could not create a unique Inquiry ID.');
}

/** Dropdown options on a cell ("list of items" or "list from a range"), or null. */
function dropdownOptions_(cell) {
  var rule = cell.getDataValidation();
  if (!rule) return null;
  var type = rule.getCriteriaType();
  var args = rule.getCriteriaValues();
  if (type === SpreadsheetApp.DataValidationCriteria.VALUE_IN_LIST) return args[0].map(String);
  if (type === SpreadsheetApp.DataValidationCriteria.VALUE_IN_RANGE) {
    return args[0]
      .getDisplayValues()
      .reduce(function (all, r) { return all.concat(r); }, [])
      .filter(function (v) { return v !== ''; });
  }
  return null;
}

/**
 * Picks the dropdown option that matches `wanted` (ignoring case), then one
 * containing `hint`; otherwise keeps `wanted`. Keeps the workbook's own
 * wording (e.g. "Full service") when its dropdown differs slightly.
 */
function matchOption_(options, wanted, hint) {
  if (!options || !options.length) return wanted;
  var w = headerKey_(wanted);
  for (var i = 0; i < options.length; i++) if (headerKey_(options[i]) === w) return options[i];
  if (hint) {
    var h = headerKey_(hint);
    for (var j = 0; j < options.length; j++) if (headerKey_(options[j]).indexOf(h) !== -1) return options[j];
  }
  return wanted;
}

/** Fallback hints if a dropdown's wording ever differs from SUPPORT_OPTIONS. */
var PACKAGE_HINTS = {
  'content-blueprint': 'blueprint',
  'content-studio': 'studio',
  'content-production': 'production',
  'full-service': 'full service',
  'not-sure': 'undecided',
};

function writeInquiry_(d) {
  var opened = openSheet_();
  var sheet = opened.sheet;
  var layout = locateColumns_(sheet);
  var row = nextRow_(sheet, layout);
  var now = new Date();
  var id = newInquiryId_(sheet, layout, opened.spreadsheet.getSpreadsheetTimeZone(), now);
  var cell = function (field) { return sheet.getRange(row, layout.columns[field]); };

  var status = PropertiesService.getScriptProperties().getProperty('INITIAL_STATUS') || 'New';
  var values = {
    id: id,
    date: now,
    fullName: d.fullName,
    email: d.email,
    phone: d.phone,
    businessName: d.businessName,
    businessDescription: d.businessDescription,
    website: d.website,
    instagram: d.instagram,
    facebook: d.facebook,
    otherProfiles: d.otherProfiles,
    hiredBefore: matchOption_(dropdownOptions_(cell('hiredBefore')), d.hiredBefore === 'yes' ? 'Yes' : 'No'),
    workedWell: d.workedWell,
    differentThisTime: d.differentThisTime,
    goals: goalsText_(d),
    challenge: d.challenge,
    supportType: matchOption_(
      dropdownOptions_(cell('supportType')),
      SUPPORT_OPTIONS[d.supportType],
      PACKAGE_HINTS[d.supportType]
    ),
    additionalInfo: d.additionalInfo,
    status: matchOption_(dropdownOptions_(cell('status')), status, 'new'),
  };

  // One cell at a time: columns between them (formulas, owner notes) stay as they are.
  Object.keys(values).forEach(function (field) {
    var value = values[field];
    if (TEXT_COLUMNS.indexOf(field) !== -1) value = asText_(value);
    else if (typeof value === 'string') value = safeCell_(value);
    if (value === '') return; // leave empty answers blank (and untouched)
    cell(field).setValue(value);
  });

  return {
    id: id,
    row: row,
    date: now,
    timeZone: opened.spreadsheet.getSpreadsheetTimeZone(),
    url: opened.spreadsheet.getUrl() + '#gid=' + sheet.getSheetId() + '&range=A' + row,
  };
}

/** "Generate leads or inquiries, Other: <their text>" */
function goalsText_(d) {
  return d.goals
    .map(function (g) {
      return g === 'other' && d.goalOther ? 'Other: ' + d.goalOther : GOAL_OPTIONS[g];
    })
    .join(', ');
}

/** Store visitor text as text: a leading apostrophe (hidden by Sheets). */
function asText_(value) {
  var text = String(value == null ? '' : value);
  return text ? "'" + text : '';
}

/** Prefix values a spreadsheet would treat as a formula. */
function safeCell_(value) {
  var text = String(value == null ? '' : value);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

// ---------- Email ----------

function notify_(d, saved) {
  var to = PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL');
  if (!to) throw new Error('NOTIFY_EMAIL script property is not set.');

  var rows = [
    ['Inquiry ID', saved.id],
    ['Submitted', Utilities.formatDate(saved.date, saved.timeZone, 'EEE d MMM yyyy, h:mm a')],
    ['Name', d.fullName],
    ['Email', d.email],
    ['Phone', d.phone],
    ['Business', d.businessName],
    ['What the business does', d.businessDescription],
    ['Website', d.website],
    ['Instagram', d.instagram],
    ['Facebook', d.facebook],
    ['Other social links', d.otherProfiles],
    ['Hired help before', d.hiredBefore === 'yes' ? 'Yes' : 'No'],
    ['What worked well', d.workedWell],
    ['What should be different', d.differentThisTime],
    ['Goals', goalsText_(d)],
    ['Biggest challenge', d.challenge],
    ['Interested package', SUPPORT_OPTIONS[d.supportType]],
    ['Additional information', d.additionalInfo],
    ['Came from', d.source],
  ].filter(function (r) { return r[1]; });

  var plain =
    rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n\n') +
    '\n\nOpen in the tracker: ' + saved.url +
    '\n\nReply to this email to answer ' + d.fullName + ' directly.';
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
    '</table><p style="font-family:sans-serif;font-size:14px"><a href="' + escape_(saved.url) +
    '">Open this inquiry in the tracker</a></p>' +
    '<p style="font-family:sans-serif;font-size:12px;color:#40484E">' +
    'Reply to this email to answer the prospect directly. They were shown the booking calendar next, ' +
    'so check Google Calendar for their appointment.</p>';

  MailApp.sendEmail({
    to: to,
    replyTo: d.email, // validated by EMAIL_PATTERN: a single, plain address
    subject: 'New discovery-call inquiry ' + saved.id + ': ' + oneLine_(d.businessName || d.fullName),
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
