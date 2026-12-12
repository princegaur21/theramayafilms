/**
 * Google Apps Script Web App for The Ramaya Films Inquiry Form
 *
 * Security Notes:
 * - Keep your Google Sheet sharing set to "Restricted" (only you).
 * - Because this Web App runs with "Execute as: Me", visitors can submit
 *   inquiries without ever seeing or accessing your Google Sheet.
 * - Do NOT commit or expose your private Sheet URL in client-side files.
 *
 * Setup:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Replace any code in Code.gs with this script and click Save.
 *    (Bound scripts automatically connect to the active sheet without needing an ID in code.)
 * 3. Click Deploy -> New deployment -> Select type: Web app.
 * 4. Set "Execute as": Me, and "Who has access": Anyone.
 * 5. Click Deploy, authorize permissions, and copy the Web App URL.
 * 6. Paste that URL into `googleSheetConfig.webAppUrl` in `js/data.js`.
 */

var HEADERS = ['Timestamp', 'Name', 'Phone', 'Event Date', 'Location', 'Details'];
var MAX_REQUESTS_PER_MINUTE = 15;
var DUPLICATE_WINDOW_SECONDS = 300;

function getTargetSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    var propId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
    if (propId) ss = SpreadsheetApp.openById(propId);
  }
  if (!ss) {
    throw new Error('Open this script from Extensions -> Apps Script inside your Google Sheet.');
  }
  var sheet = ss.getSheets()[0];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

/**
 * Neutralize spreadsheet formula injection (cells starting with =, +, -, @, tab, CR)
 * and enforce a maximum length.
 */
function sanitizeCell_(value, maxLen) {
  var str = String(value || '').replace(/[\r\n]+/g, ' ').trim();
  if (maxLen && str.length > maxLen) {
    str = str.slice(0, maxLen);
  }
  if (/^[=+\-@\t]/.test(str)) {
    str = "'" + str;
  }
  return str;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse_({ status: 'ok' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    return jsonResponse_({ status: 'error', message: 'Busy, please retry.' });
  }

  try {
    var payload = {};
    if (e && e.parameter && (e.parameter.fullName || e.parameter.phone || e.parameter.company)) {
      payload = e.parameter;
    } else if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }

    // 1. Honeypot check: bots often fill hidden fields; silently ignore
    if (String(payload.company || '').trim() !== '') {
      return jsonResponse_({ status: 'success' });
    }

    // 2. Validate required fields & phone format (exact 10 digits)
    var fullName = sanitizeCell_(payload.fullName, 100);
    var phoneDigits = String(payload.phone || '').replace(/\D/g, '');
    var eventDate = sanitizeCell_(payload.eventDate, 40);
    var location = sanitizeCell_(payload.location, 150);
    var details = sanitizeCell_(payload.details, 1000);

    if (fullName.length < 2 || !/^\d{10}$/.test(phoneDigits) || !eventDate || location.length < 2) {
      return jsonResponse_({ status: 'error', message: 'Invalid inquiry fields.' });
    }

    // 3. Rate limiting & duplicate submission guard via Script Cache
    var cache = CacheService.getScriptCache();
    var minuteBucket = 'rate_' + Math.floor(Date.now() / 60000);
    var currentCount = Number(cache.get(minuteBucket) || '0');
    if (currentCount >= MAX_REQUESTS_PER_MINUTE) {
      return jsonResponse_({ status: 'error', message: 'Too many requests.' });
    }

    var dupKey = 'dup_' + phoneDigits + '_' + eventDate.replace(/\s+/g, '');
    if (cache.get(dupKey)) {
      return jsonResponse_({ status: 'success' });
    }

    // 4. Write sanitized row to private sheet
    var sheet = getTargetSheet_();
    var timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd/MM/yyyy HH:mm:ss');

    sheet.appendRow([
      timestamp,
      fullName,
      phoneDigits,
      eventDate,
      location,
      details
    ]);

    cache.put(minuteBucket, String(currentCount + 1), 65);
    cache.put(dupKey, '1', DUPLICATE_WINDOW_SECONDS);

    return jsonResponse_({ status: 'success' });
  } catch (err) {
    return jsonResponse_({ status: 'error', message: 'Submission failed.' });
  } finally {
    lock.releaseLock();
  }
}
