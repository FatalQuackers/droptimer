// =============================================================
//  EDIT THIS FILE to change the timers and calendar.
//  All times are UTC, written as ISO strings: "2026-12-31T23:00:00Z"
//  The site converts them to each visitor's local time automatically.
//
//  NOTE: Epic doesn't publish a public API for season / event dates,
//  so the dates below are ESTIMATES. Update them when Epic announces
//  the real ones.
// =============================================================

window.SITE_CONFIG = {
  // The big countdown at the top of the page
  season: {
    name: "Current Season",
    start: "2026-11-29T09:00:00Z",
    end: "2027-03-06T06:00:00Z",
  },

  // Calendar + "Upcoming" list.
  // type: "season" | "event" | "live" | "comp" | "update" | "shop"
  events: [
    { title: "Season launch",              type: "season", start: "2026-11-29T09:00:00Z" },
    { title: "v33.10 update (est.)",       type: "update", start: "2026-12-09T09:00:00Z" },
    { title: "Winterfest begins (est.)",   type: "event",  start: "2026-12-17T14:00:00Z", end: "2027-01-06T14:00:00Z" },
    { title: "Holiday skins in shop (est.)", type: "shop", start: "2026-12-24T00:00:00Z" },
    { title: "New Year's Eve countdown",   type: "live",   start: "2026-12-31T23:00:00Z", note: "Hourly countdowns usually run in every time zone." },
    { title: "v33.20 update (est.)",       type: "update", start: "2027-01-13T09:00:00Z" },
    { title: "FNCS Major 1 (est.)",        type: "comp",   start: "2027-02-12T18:00:00Z", end: "2027-02-14T22:00:00Z" },
    { title: "Season finale live event (est.)", type: "live", start: "2027-03-05T20:00:00Z" },
    { title: "Season ends (est.)",         type: "season", start: "2027-03-06T06:00:00Z" },
  ],
};
