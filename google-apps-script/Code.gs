/**
 * Google Apps Script Web App for The Ramaya Films Inquiry Form
 * Linked Sheet: https://docs.google.com/spreadsheets/d/1WzrY1ug6ZDV6TzWmRDj7A_J3Yz_F5-9MjcByBA2UZPQ/edit?gid=0#gid=0
 *
 * Setup:
 * 1. Open the Google Sheet above -> Extensions -> Apps Script.
 * 2. Replace any code in Code.gs with this script and click Save.
 * 3. Click Deploy -> New deployment -> Select type: Web app.
 * 4. Set "Execute as": Me, and "Who has access": Anyone.
 * 5. Click Deploy, authorize permissions, and copy the Web App URL.
 * 6. Paste that URL into `googleSheetConfig.webAppUrl` in `js/data.js`.
 */

var SPREADSHEET_ID = '1WzrY1ug6ZDV6TzWmRDj7A_J3Yz_F5-9MjcByBA2UZPQ';
var HEADERS = ['Timestamp', 'Name', 'Phone', 'Event Date', 'Location', 'Details'];

function getTargetSheet_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheets()[0];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', sheetId: SPREADSHEET_ID }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var payload = {};

    if (e && e.parameter && (e.parameter.fullName || e.parameter.phone)) {
      payload = e.parameter;
    } else if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }

    var sheet = getTargetSheet_();
    var timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd/MM/yyyy HH:mm:ss');

    sheet.appendRow([
      timestamp,
      payload.fullName || '',
      payload.phone || '',
      payload.eventDate || '',
      payload.location || '',
      payload.details || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
