/**
 * Jackson Hole Candle Company: Google Sheet backend.
 * Run setup() once, then Deploy > New deployment > Web app.
 */
const LEADS = 'Submissions';
const ITEMS = 'Items';
const NOTIFY_EMAIL = ''; // optional: your email, to get a message for each request

const ITEM_HEADERS = ['Title', 'Description', 'Price', 'Status', 'Image URL', 'Date Posted', 'Show', 'Color'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(LEADS)) ss.insertSheet(LEADS);
  if (!ss.getSheetByName(ITEMS)) {
    const sheet = ss.insertSheet(ITEMS);
    sheet.appendRow(ITEM_HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange('G2:G500').insertCheckboxes();
  }
}

// Website asks for the listings
function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ITEMS);
  if (!sheet) return json({ ok: false, error: 'Run setup() first' });

  const rows = sheet.getDataRange().getDisplayValues();
  const headers = rows.shift();
  const items = rows
    .map(function (row) {
      const r = {};
      headers.forEach(function (h, i) { r[h] = row[i]; });
      return r;
    })
    .filter(function (r) { return r['Title'] && r['Show'] === 'TRUE'; })
    // newest first; undated rows go last
    .sort(function (a, b) { return (Date.parse(b['Date Posted']) || 0) - (Date.parse(a['Date Posted']) || 0); })
    .map(function (r) {
      return { title: r['Title'], description: r['Description'], price: r['Price'], status: r['Status'], image: r['Image URL'], color: r['Color'] };
    });

  return json({ ok: true, items: items });
}

// Contact form submission: one column per form field, added automatically
function doPost(e) {
  const data = (e && e.parameter) || {};
  if (data.website) return json({ ok: true }); // spam bot: pretend it worked

  const fields = Object.keys(data)
    .filter(function (k) { return k !== 'website' && k !== 'cf-turnstile-response' && /^[A-Za-z][A-Za-z0-9 _-]{0,40}$/.test(k); })
    .slice(0, 20);
  if (!data.Name || !data.Email || !data.Phone) return json({ ok: false, error: 'Missing fields' });

  if (!passedCaptcha(data['cf-turnstile-response'])) return json({ ok: false, error: 'Captcha failed' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(LEADS) || ss.insertSheet(LEADS);
    const headers = sheet.getLastColumn()
      ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
      : [];

    ['Timestamp'].concat(fields).forEach(function (name) {
      if (headers.indexOf(name) === -1) {
        headers.push(name);
        sheet.getRange(1, headers.length).setValue(name).setFontWeight('bold');
      }
    });
    sheet.setFrozenRows(1);

    sheet.appendRow(headers.map(function (h) {
      if (h === 'Timestamp') return new Date();
      return fields.indexOf(h) === -1 ? '' : safe(data[h]);
    }));
  } finally {
    lock.releaseLock();
  }

  if (NOTIFY_EMAIL) {
    // The row is already saved, so an email problem must not fail the request
    try {
      MailApp.sendEmail(NOTIFY_EMAIL, 'New candle request',
        fields.map(function (k) { return k + ': ' + data[k]; }).join('\n'));
    } catch (err) {
      console.error(err);
    }
  }
  return json({ ok: true });
}

// Asks Cloudflare whether the captcha token is real. Rejects if anything is wrong.
function passedCaptcha(token) {
  const secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) console.error('TURNSTILE_SECRET is not set in Script Properties');
  if (!secret || !token) return false;
  try {
    const res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'post',
      payload: { secret: secret, response: token },
    });
    return JSON.parse(res.getContentText()).success === true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

// Stops typed text from running as a spreadsheet formula
function safe(value) {
  const text = String(value).slice(0, 2000);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
