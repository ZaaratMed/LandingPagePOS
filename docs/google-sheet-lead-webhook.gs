/**
 * Saves each lead from the landing page as a row in a Google Sheet.
 *
 * 1. Create a Google Sheet, then Extensions > Apps Script, and paste this file.
 * 2. Replace SECRET with a long random phrase. Put the same one in LEAD_WEBHOOK_SECRET.
 * 3. Deploy > New deployment > Web app. Execute as: Me. Access: Anyone.
 * 4. Copy the URL ending in /exec into LEAD_WEBHOOK_URL, then rebuild the site.
 */
const SECRET = 'CHANGE_ME';
const COLUMNS = ['receivedAt', 'status', 'name', 'phone', 'city', 'serviceArea', 'activity', 'pack',
  'price', 'priceFrom', 'message', 'lang', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content',
  'utm_term', 'utm_id', 'fbclid', 'fbp', 'fbc', 'landing', 'referrer', 'id'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse(e.postData.contents);
    if (SECRET === 'CHANGE_ME' || body.secret !== SECRET) return answer({ ok: false, error: 'secret' });
    lock.waitLock(5000);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
    // The leading apostrophe keeps "+212..." as text and stops anyone injecting a formula.
    const row = COLUMNS.map(function (key) {
      const value = body.lead[key];
      if (value === undefined || value === null) return '';
      return typeof value === 'string' ? "'" + value : value;
    });
    // A customer who corrects their details sends the same id again: update their row.
    const ids = sheet.getRange(1, COLUMNS.indexOf('id') + 1, sheet.getLastRow(), 1);
    const known = ids.createTextFinder(String(body.lead.id)).matchEntireCell(true).findNext();
    if (known) sheet.getRange(known.getRow(), 1, 1, row.length).setValues([row]);
    else sheet.appendRow(row);
    return answer({ ok: true });
  } catch (error) {
    return answer({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

function answer(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
