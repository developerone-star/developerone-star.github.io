// ───────────────────────────────────────────────────────────────
//  Performance Board – settings
// ───────────────────────────────────────────────────────────────
window.BOARD_CONFIG = {
  // Paste the full Google Sheet link here (or just the sheet ID).
  // The sheet must be shared as "Anyone with the link → Viewer".
  // Leave empty to show demo data.
  SHEET_URL: "https://docs.google.com/spreadsheets/d/17xQtBztoMhes8N1_bWFz1-4kgbbkkd945_Zgr9BVLwc/edit?usp=sharing",

  // Tab names inside the spreadsheet, one per panel.
  // Each tab needs the columns: Name, Team, and Offers (or Joinings).
  OFFERS_TAB: "Offers",
  JOININGS_TAB: "Joinings",

  // How often to check the sheet for changes (seconds).
  REFRESH_SECONDS: 5,

  // Everyone with a count above 0 is shown. If a panel has more people than
  // this, it rotates through pages, changing every PAGE_SECONDS.
  ROWS_PER_PAGE: 4,
  PAGE_SECONDS: 8,

  // Text at the bottom of the screen.
  TAGLINE: "Every Offer and Joining Drives Our Growth",
};
