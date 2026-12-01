# Connect RSVP to Google Sheets

1. Open the existing responses spreadsheet and choose **Extensions → Apps Script**. Copy [Code.gs](Code.gs) into the editor and save it. The script uses the existing tab with ID `0` and the headers `code`, `name`, `attending`, `contact`, `notes`, and `responded_at` in the first six columns.
2. Select `setupRsvp` and click **Run**. Authorize the script when prompted. This installs green `yes` and red `no` conditional formatting on the attendance column and generates a shared secret in **Project Settings → Script properties**. Rerun setup if the attendance column moves.
3. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone** so the Vercel server can call the web app. Keep the spreadsheet itself private.
4. In Vercel, set `RSVP_SCRIPT_URL` to the deployed Google Apps Script URL ending in `/exec`. Set `RSVP_SCRIPT_SECRET` to the matching value in Apps Script’s **Script properties**. Use server-side environment variables for each deployment environment that should accept RSVPs. Keep the secret out of GitHub and guest-facing code.
5. Deploy the site after saving the variables. Submit a clearly labeled test response and verify it appears in the sheet. Reload the invitation and submit the same full name with a different attendance choice to verify that the row updates and the cell changes color. Submit a different full name with the same contact details to confirm that a new row is added.

The script matches full names regardless of capitalization and extra spaces. An existing name keeps its response code when its row is updated. Each new name gets its own row and response code. The script writes the timestamp using the spreadsheet’s time zone. Each submission uses the current headers, and any extra columns to the right of the six RSVP columns are preserved.

## Update an existing deployment

Replace the existing script with the current [Code.gs](Code.gs) and save. Choose **Deploy → Manage deployments**, edit the active deployment, select **New version**, and deploy. The existing web app URL, Vercel settings, and attendance formatting still apply.
