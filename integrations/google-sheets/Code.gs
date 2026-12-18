/**
 * Purple Aura: website enquiries → Google Sheet.
 *
 * Paste this into the sheet's Apps Script editor (Extensions → Apps Script),
 * run `setup` once, then deploy as a web app. Full steps:
 * integrations/google-sheets/README.md in the website project.
 *
 * The website posts each enquiry as JSON with a shared secret. The secret is
 * kept in Script Properties (never in this code), so the web app URL alone
 * cannot be used to write to the sheet.
 */

const SHEET_NAME = "Enquiries";
const HEADERS = ["Received", "Looking for", "Name", "Email", "Phone", "Company", "Website", "Concern", "Status", "Notes", "Enquiry ID"];

/** Run once from the editor: creates the Enquiries tab and the shared secret. */
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    // Reuse the blank first tab of a new spreadsheet rather than adding another.
    const first = book.getSheets()[0];
    sheet = first.getLastRow() === 0 ? first.setName(SHEET_NAME) : book.insertSheet(SHEET_NAME, 0);
  }
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight("bold").setFontColor("#ffffff").setBackground("#432273");
  sheet.setFrozenRows(1);
  sheet.setColumnWidths(1, HEADERS.length, 150);
  sheet.setColumnWidth(8, 360);
  sheet.getRange("A:A").setNumberFormat("dd mmm yyyy, hh:mm");
  sheet.getRange("H:H").setWrap(true);
  // Status dropdown for following enquiries up.
  sheet.getRange("I2:I").setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(["New", "Contacted", "Proposal sent", "Won", "Closed"], true).build());

  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SHARED_SECRET")) {
    props.setProperty("SHARED_SECRET", Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, ""));
  }
  console.log("Setup complete. Your GOOGLE_SHEETS_SECRET (put it in the website's .env file):\n" + props.getProperty("SHARED_SECRET"));
}

/** Receives an enquiry from the website. */
function doPost(e) {
  let data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return reply({ ok: false, error: "bad-json" }); }

  const secret = PropertiesService.getScriptProperties().getProperty("SHARED_SECRET");
  if (!secret || data.secret !== secret) return reply({ ok: false, error: "unauthorised" });

  const e1 = data.enquiry || {};
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) return reply({ ok: false, error: "run-setup-first" });
    // Skip duplicates (e.g. a retried request).
    const ids = sheet.getLastRow() > 1 ? sheet.getRange(2, 11, sheet.getLastRow() - 1, 1).getValues().flat() : [];
    if (e1.id && ids.indexOf(e1.id) !== -1) return reply({ ok: true, duplicate: true });

    sheet.appendRow([
      e1.receivedAt ? new Date(e1.receivedAt) : new Date(),
      safe(e1.topic), safe(e1.name), safe(e1.email), safe(e1.phone), safe(e1.company),
      safe(e1.website), safe(e1.message), "New", "", safe(e1.id),
    ]);
  } finally {
    lock.releaseLock();
  }
  return reply({ ok: true });
}

/** Visitors' text is stored as plain text, never as a formula. */
function safe(v) {
  const s = String(v == null ? "" : v).slice(0, 5000);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
