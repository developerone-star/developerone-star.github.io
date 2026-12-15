# Performance Board

A TV display showing top "Offers Released" and "Joinings Confirmed", fed live from a Google Sheet.

## 1. Set up the Google Sheet

Two tabs, one per panel, each with headers in row 1:

**Offers** tab: `Name`, `Team`, `Offers`
**Joinings** tab: `Name`, `Team`, `Joinings`

- If a person appears on several rows, their numbers are added together.
- Everyone with a count above 0 is shown, highest first; people with 0 are hidden.
- New names appear automatically, all on one screen: rows shrink to fit, and a panel with
  more than 7 people (`SINGLE_COLUMN_MAX`) splits into two columns.

Then click **Share → General access → Anyone with the link → Viewer**.

## 2. Connect it

Open `config.js`, paste the sheet link into `SHEET_URL`, and set `OFFERS_TAB` / `JOININGS_TAB`
to the tab names. Spell them exactly as in the sheet: a wrong name silently reads the first tab.

## 3. Show it on the TV

Open `index.html` in Chrome on the TV / attached device and press **F11** for full screen.
It works straight from the file, or from any static host.

The board re-reads the sheet every 5 seconds (`REFRESH_SECONDS`). A changed number pops
when it updates. If the connection drops, the last data stays on screen and it keeps retrying.

The "As of" date is today's date on the device.
