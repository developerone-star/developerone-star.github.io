# Performance Board

A TV display showing top "Offers Released" and "Joinings Confirmed", fed live from a Google Sheet.

## 1. Set up the Google Sheet

One row per person, with these headers in row 1:

| Name   | Team              | Offers | Joinings |
|--------|-------------------|--------|----------|
| Priya  | Talent Gladiators | 4      | 0        |
| Agalya | Talent Gladiators | 2      | 2        |
| Bikash | Talent Gladiators | 0      | 2        |

- Column order doesn't matter; headers are matched by name.
- If a person appears on several rows, their numbers are added together.
- The board shows the top 3 in each panel; people with 0 are hidden.

Then click **Share → General access → Anyone with the link → Viewer**.

## 2. Connect it

Open `config.js` and paste the sheet link into `SHEET_URL`. Set `SHEET_NAME` to the tab name
(or copy the link while that tab is open, so it contains `gid=`).

## 3. Show it on the TV

Open `index.html` in Chrome on the TV / attached device and press **F11** for full screen.
It works straight from the file, or from any static host.

The board re-reads the sheet every 5 seconds (`REFRESH_SECONDS`). A changed number pops
when it updates. If the connection drops, the last data stays on screen and it keeps retrying.

The "As of" date is today's date on the device.
