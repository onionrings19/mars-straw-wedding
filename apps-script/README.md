# Connect RSVP to Google Sheets

1. Open the existing responses spreadsheet and choose **Extensions → Apps Script**. Copy [Code.gs](Code.gs) into the editor and save it. The script uses the existing tab with ID `0` and the headers `code`, `name`, `attending`, `contact`, `notes`, and `responded_at` in the first six columns.
2. Select `setupRsvp` and click **Run**. Authorize the script when prompted. This installs green `yes` and red `no` conditional formatting on the attendance column and generates a shared secret in **Project Settings → Script properties**. Rerun setup if the attendance column moves.
3. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone** so the Vercel server can call the web app. Keep the spreadsheet itself private.
4. In Vercel, set `RSVP_SCRIPT_URL` to the deployed Google Apps Script URL ending in `/exec`. Set `RSVP_SCRIPT_SECRET` to the matching value in Apps Script’s **Script properties**. Use server-side environment variables for each deployment environment that should accept RSVPs. Keep the secret out of GitHub and guest-facing code.
5. Deploy the site after saving the variables. Submit a clearly labeled test response and verify it appears in the sheet. Change the attendance choice in the same browser tab and submit again to test that the same row updates and the cell changes color.

The form generates a random response code for each browser tab and reuses it when that tab retries or updates its response. The script writes the timestamp using the spreadsheet’s time zone. Each submission uses the current headers, and any extra columns to the right of the six RSVP columns are preserved.
