/* =====================================================
   DATA: the only file you edit when results come out
   ===================================================== */

const SITE = {
  // true  -> team names show as "Mystery Team" (final reveal not yet done)
  // false -> real team names are shown
  standingsHidden: true
};

// Team order here = order of the bars in each result card.
const teams = [
  { code: "BC",   name: "Red Lions" },
  { code: "CEAS", name: "Black Manta Rays" },
  { code: "CEAT", name: "Orange Foxes" },
  { code: "CHS",  name: "White Wolves" },
  { code: "SHS",  name: "Yellow Tamaraws" }
];

const CATEGORY_LABELS = {
  sports: "Sports",
  socio:  "Socio Cultural",
  acads:  "Academics",
  hiyas:  "Hiyas",
  partner: "Partner Clubs"
};

// Placements are listed 1st to 5th.
// countsForLeaderboard: false -> shown in the cards, no points added.
// To add a result: copy one { ... } block and add a comma after the previous one.
const results = [
  {
    event: "Labay Tunga", category: "sports",
    releasedAt: "2026-12-04T16:22:00+08:00", countsForLeaderboard: true,
    placements: [
      { team: "SHS", points: 10 }, { team: "CHS", points: 8 },
      { team: "CEAT", points: 6 }, { team: "BC", points: 4 }, { team: "CEAS", points: 2 }
    ]
  },
  {
    event: "Luksong Tinik", category: "sports",
    releasedAt: "2026-12-04T15:52:00+08:00", countsForLeaderboard: true,
    placements: [
      { team: "SHS", points: 10 }, { team: "CEAT", points: 8 },
      { team: "CHS", points: 6 }, { team: "BC", points: 4 }, { team: "CEAS", points: 2 }
    ]
  },
  {
    event: "Futsal (Women)", category: "sports",
    releasedAt: "2026-12-04T15:52:00+08:00", countsForLeaderboard: true,
    placements: [
      { team: "SHS", points: 10 }, { team: "CHS", points: 8 },
      { team: "CEAT", points: 6 }, { team: "CEAS", points: 4 }, { team: "BC", points: 2 }
    ]
  },
  {
    event: "Futsal (Men)", category: "sports",
    releasedAt: "2026-12-04T14:31:00+08:00", countsForLeaderboard: true,
    placements: [
      { team: "CHS", points: 10 }, { team: "SHS", points: 8 },
      { team: "CEAT", points: 6 }, { team: "BC", points: 4 }, { team: "CEAS", points: 2 }
    ]
  },
  {
    event: "Socio Night", category: "socio",
    releasedAt: "2026-11-29T23:30:00+08:00", countsForLeaderboard: true,
    placements: [
      { team: "SHS", points: 10 }, { team: "CHS", points: 8 },
      { team: "CEAT", points: 6 }, { team: "BC", points: 4 }, { team: "CEAS", points: 2 }
    ]
  },
  {
    event: "Dance Battle Rumble", category: "socio",
    releasedAt: "2026-11-29T23:30:00+08:00", countsForLeaderboard: true,
    placements: [
      { team: "SHS", points: 10 }, { team: "CHS", points: 8 },
      { team: "CEAT", points: 6 }, { team: "BC", points: 4 }, { team: "CEAS", points: 2 }
    ]
  },
  {
    event: "Pas de Deux", category: "socio",
    releasedAt: "2026-11-29T23:30:00+08:00", countsForLeaderboard: true,
    placements: [
      { team: "SHS", points: 10 }, { team: "CHS", points: 8 },
      { team: "CEAT", points: 6 }, { team: "BC", points: 4 }, { team: "CEAS", points: 2 }
    ]
  },
  {
    event: "Marista Superstar", category: "socio",
    releasedAt: "2026-11-29T23:30:00+08:00", countsForLeaderboard: false,
    placements: [
      { team: "SHS", points: 0 }, { team: "CHS", points: 0 },
      { team: "CEAT", points: 0 }, { team: "BC", points: 0 }, { team: "CEAS", points: 0 }
    ]
  }
];

/* =====================================================
   SCHEDULE (used by schedule.html)
   date     : "YYYY-MM-DD"
   start/end: 24-hour "HH:MM" (end can be null)
   category : acads | sports | socio | hiyas | partner
   teams    : optional, two team codes for a matchup, e.g. ["SHS", "BC"]
   round    : optional, e.g. "Round 1, Match 1"
   ===================================================== */
const schedule = [
  {
    date: "2026-12-12",
    tab: "DAY 0",
    rows: [
      { start: "07:30", end: "17:30", event: "Pickleball (ALUMNI)", venue: "CA1", category: "sports" },
      { start: "13:00", end: "15:00", event: "Debate Seminar", venue: "RL Workshop Room", category: "acads" }
    ]
  },
  {
    date: "2026-12-13",
    tab: "DAY 0.5",
    rows: [
      // CHECK: your old time was 3:00 AM to 11:30 AM
      { start: "03:00", end: "11:30", event: "Marist Move: Fun Run for a Cause", venue: "Field", category: "partner" },
      // CHECK: your old time was 8:00 PM to 3:00 PM (typo?). I used 08:00 to 15:00.
      // The teams/round on this row are just a SAMPLE so you can see the matchup layout.
      { start: "08:00", end: "15:00", event: "Basketball M&W", venue: "CA1", category: "sports",
        round: "Round 1, Match 1", teams: ["SHS", "CHS"] },
      { start: "08:00", end: "15:00", event: "Pickleball (Department & Faculty)", venue: "CA1", category: "sports" },
      { start: "08:00", end: "13:00", event: "Softball M&W", venue: "Field", category: "sports" },
      { start: "15:00", end: null,    event: "Alotanay", venue: "Field", category: "sports" }
    ]
  }
];