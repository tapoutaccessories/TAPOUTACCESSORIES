/**
 * Tap Out Accessories — Newsletter & Drop Alert Google Sheet Webhook
 *
 * Columns auto-created on first submission:
 *   Timestamp (IST) | Email | Source | ISO Timestamp
 *
 * Setup:
 *   1. Open your Newsletter Google Sheet -> Extensions -> Apps Script.
 *   2. Delete any placeholder code and paste this entire script.
 *   3. Click Deploy -> New deployment -> Select type: Web app.
 *   4. Set:
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   5. Click Deploy, authorize when prompted, and copy the Web App URL (ends with /exec).
 *   6. Paste that URL into GOOGLE_SHEETS_WEBHOOK_URL in backend/.env (and Vercel backend env vars).
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp (IST)', 'Email', 'Source', 'ISO Timestamp']);
      sheet.getRange(1, 1, 1, 4).setFontWeight('bold');
    }

    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var email = String(body.email || '').trim().toLowerCase();
    var source = String(body.source || 'footer-newsletter').trim();
    var istTime = String(body.submitted_at_ist || new Date().toLocaleString('en-IN'));
    var isoTime = String(body.submitted_at_iso || new Date().toISOString());

    if (!email || email.indexOf('@') === -1) {
      return jsonResponse({ ok: false, error: 'Valid email is required.' });
    }

    // Prevent duplicate rows for the same email + source
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      var existing = sheet.getRange(2, 2, lastRow - 1, 2).getValues();
      for (var i = 0; i < existing.length; i++) {
        if (
          String(existing[i][0]).trim().toLowerCase() === email &&
          String(existing[i][1]).trim() === source
        ) {
          return jsonResponse({ ok: true, duplicate: true });
        }
      }
    }

    sheet.appendRow([istTime, email, source, isoTime]);
    return jsonResponse({ ok: true, duplicate: false });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
