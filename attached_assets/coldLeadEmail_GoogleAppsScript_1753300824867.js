
// Google Apps Script: Send email from Google Sheet on new cold lead entry

function sendColdLeadAlert() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("ColdLeads");
  const data = sheet.getDataRange().getValues();
  const lastRow = data[data.length - 1];

  const client = lastRow[0];
  const budget = lastRow[1];
  const planner = lastRow[2];

  MailApp.sendEmail({
    to: "info@psplweddings.com",
    subject: "❄️ Cold Lead Detected",
    body: "Lead: " + client + "\nBudget: ₹" + budget + "\nAssigned Planner: " + planner,
    replyTo: "info@psplweddings.com"
  });
}
