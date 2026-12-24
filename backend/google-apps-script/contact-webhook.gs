/**
 * Tap Out Accessories — Contact Form Google Sheet Webhook (Separate Spreadsheet)
 *
 * Columns auto-created on first submission:
 *   Timestamp (IST) | Name | Email | Mobile Number | Topic | Message | ISO Timestamp
 *
 * Setup:
 *   1. Open your Contact Messages Google Sheet -> Extensions -> Apps Script.
 *   2. Delete any placeholder code and paste this entire script.
 *   3. Click Deploy -> New deployment -> Select type: Web app.
 *   4. Set:
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   5. Click Deploy, authorize when prompted, and copy the Web App URL (ends with /exec).
 *   6. Paste that URL into GOOGLE_SHEETS_CONTACT_WEBHOOK_URL in backend/.env (and Vercel backend env vars).
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp (IST)',
        'Name',
        'Email',
        'Mobile Number',
        'Topic',
        'Message',
        'ISO Timestamp',
      ]);
      sheet.getRange(1, 1, 1, 7).setFontWeight('bold');
    }

    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var name = String(body.name || '').trim();
    var email = String(body.email || '').trim().toLowerCase();
    var phone = String(body.phone || '').trim();
    var subject = String(body.subject || 'General Inquiry').trim();
    var message = String(body.message || '').trim();
    var istTime = String(body.submitted_at_ist || new Date().toLocaleString('en-IN'));
    var isoTime = String(body.submitted_at_iso || new Date().toISOString());

    if (!name || !email || email.indexOf('@') === -1 || !phone || !message) {
      return jsonResponse({
        ok: false,
        error: 'Name, valid email, mobile number, and message are required.',
      });
    }

    // Prefix leading '+' with apostrophe so Google Sheets stores phone as text, not a formula
    var safePhone = phone.charAt(0) === '+' ? "'" + phone : phone;

    sheet.appendRow([istTime, name, email, safePhone, subject, message, isoTime]);
    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
