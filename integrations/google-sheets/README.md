   # Website enquiries → Google Sheet

Every contact-form enquiry is added as a row in your Google Sheet, alongside
the Brevo email. Setup takes about five minutes, signed in as
**chijiubachinonsojanet@gmail.com**.

## 1. Create the sheet

1. Go to <https://sheets.new> and name it, e.g. **Purple Aura – Website Enquiries**.
2. Open **Extensions → Apps Script**.
3. Delete the sample code, paste in everything from [`Code.gs`](./Code.gs), and
   click **Save** (the disk icon).

## 2. Run setup once

1. In the toolbar's function menu choose **setup**, then click **Run**.
2. Google asks for permission: **Review permissions** → choose your account →
   **Advanced** → **Go to (project name)** → **Allow**.
   (This warning appears for every personal script; the script only touches
   this spreadsheet.)
3. The **Execution log** shows `Your GOOGLE_SHEETS_SECRET … ` followed by a
   long code. Keep that tab open: you'll need the code in step 4.

The sheet now has an **Enquiries** tab with headers and a Status dropdown.

## 3. Deploy as a web app

1. **Deploy → New deployment** → the gear icon → **Web app**.
2. **Execute as:** Me. **Who has access:** Anyone.
   ("Anyone" is needed so the website server can reach it; without the secret
   code, requests are refused.)
3. **Deploy**, then copy the **Web app URL** (it ends in `/exec`).

## 4. Connect the website

Add both values to the `.env` file in the project folder (never commit it, and
don't paste them into chats):

```
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/…/exec
GOOGLE_SHEETS_SECRET=the code from the execution log
```

Then restart: `docker compose up -d`, and send a test enquiry from the
Contact page. (While `CONTACT_DRY_RUN=true`, nothing is sent to the sheet.)

## Notes

- **Changing the script later:** Deploy → Manage deployments → edit (pencil) →
  Version: **New version** → Deploy. The URL stays the same.
- **New secret:** Project Settings → Script properties → delete
  `SHARED_SECRET`, run **setup** again, and update `.env`.
- The sheet holds visitors' personal details. Keep it private: don't share it
  by public link.
- If the sheet is unreachable, the enquiry is still emailed through Brevo and
  kept in the admin inbox; the server log records the failure.
