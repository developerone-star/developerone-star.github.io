// ───────────────────────────────────────────────────────────────
//  Performance Board – settings
// ───────────────────────────────────────────────────────────────
window.BOARD_CONFIG = {
  // Paste the full Google Sheet link here (or just the sheet ID).
  // The sheet must be shared as "Anyone with the link → Viewer".
  // Leave empty to show demo data.
  SHEET_URL: "https://docs.google.com/spreadsheets/d/17xQtBztoMhes8N1_bWFz1-4kgbbkkd945_Zgr9BVLwc/edit?usp=sharing",

  // Tab name inside the spreadsheet. Leave empty to use the first tab.
  // Ignored if the link above contains "gid=".
  SHEET_NAME: "",

  // How often to check the sheet for changes (seconds).
  REFRESH_SECONDS: 5,

  // How many people to show in each panel.
  TOP_N: 3,

  // Text at the bottom of the screen.
  TAGLINE: "Every Offer and Joining Drives Our Growth",
};
