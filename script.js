/* =====================================================
   1. DATA: the only part you edit when results come out
   ===================================================== */
const teams = [
  { name: "Black Manta Rays", base: 0 },
  { name: "Yellow Tamaraws", base: 0 },
  { name: "Red Lions", base: 0 },
  { name: "Orange Foxes", base: 0 },
  { name: "White Wolves", base: 0 }
];

// countsForLeaderboard: true  -> points are added to the leaderboard
// countsForLeaderboard: false -> shown in the cards, but no points added
// To add a result, copy one { ... } block, add a comma after the previous one.
const results = [
  {
    event: "Futsal",
    category: "sports",
    releasedAt: "2026-11-28T00:38:00+08:00",
    countsForLeaderboard: true,
    placements: [
      { team: "Red Lions", points: 10 },
      { team: "Orange Foxes", points: 8 },
      { team: "Black Manta Rays", points: 6 },
      { team: "Yellow Tamaraws", points: 4 },
      { team: "White Wolves", points: 2 }
    ]
  },
  {
    event: "Pas De Deux",
    category: "socio",
    releasedAt: "2026-11-27T23:00:00+08:00",
    countsForLeaderboard: true,
    placements: [
      { team: "Black Manta Rays", points: 10 },
      { team: "Yellow Tamaraws", points: 8 },
      { team: "White Wolves", points: 6 },
      { team: "Orange Foxes", points: 4 },
      { team: "Red Lions", points: 2 }
    ]
  },
  {
    event: "Drama Skit",
    category: "acads",
    releasedAt: "2026-11-02T10:00:00+08:00",
    countsForLeaderboard: false,
    placements: [
      { team: "Red Lions", points: 0 },
      { team: "Orange Foxes", points: 0 },
      { team: "Black Manta Rays", points: 0 },
      { team: "Yellow Tamaraws", points: 0 },
      { team: "White Wolves", points: 0 }
    ]
  }
];

/* =====================================================
   2. LEADERBOARD AND RESULT CARDS
   ===================================================== */
const RANKS = ["1ST", "2ND", "3RD", "4TH", "5TH"];

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit", timeZone: "Asia/Manila"
  });
}

function formatReleased(iso) {
  const d = new Date(iso);
  const withinDay = Date.now() - d.getTime() < 24 * 60 * 60 * 1000;

  if (withinDay) {
    return "Released " + formatTime(iso);
  }
  return "Released " + d.toLocaleDateString("en-US", {
    month: "short", day: "numeric", timeZone: "Asia/Manila"
  });
}

function computeTotals() {
  const totals = {};
  teams.forEach(t => { totals[t.name] = t.base; });

  results.forEach(r => {
    if (!r.countsForLeaderboard) return;
    r.placements.forEach(p => {
      totals[p.team] = (totals[p.team] ?? 0) + p.points;
    });
  });

  return totals;
}

function renderLeaderboard() {
  const totals = computeTotals();
  const highest = Math.max(...Object.values(totals), 1);

  document.querySelectorAll(".bar").forEach(bar => {
    const total = totals[bar.dataset.team] ?? 0;
    bar.style.height = Math.max((total / highest) * 100, 5) + "%";
    bar.querySelector(".score").textContent = total.toFixed(1);
  });

  const ranked = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const leadText = document.getElementById("lead-text");

  if (leadText && ranked.length >= 2) {
    const gap = ranked[0][1] - ranked[1][1];
    leadText.textContent = gap === 0
      ? `${ranked[0][0]} and ${ranked[1][0]} are tied at ${ranked[0][1].toFixed(1)} points.`
      : `${ranked[0][0]} lead ${ranked[1][0]} by ${gap.toFixed(1)} points.`;
  }

  const counted = results.filter(r => r.countsForLeaderboard).length;
  const eventsCount = document.getElementById("events-count");
  if (eventsCount) eventsCount.textContent = `${counted} events counted.`;

  const newest = [...results].sort(
    (a, b) => new Date(b.releasedAt) - new Date(a.releasedAt)
  )[0];
  const updated = document.querySelector(".updated strong");
  if (updated && newest) updated.textContent = formatTime(newest.releasedAt);
}

function renderResults() {
  const grid = document.getElementById("results-grid");
  if (!grid) return;

  const newestFirst = [...results].sort(
    (a, b) => new Date(b.releasedAt) - new Date(a.releasedAt)
  );

  grid.innerHTML = newestFirst.map(r => `
    <article class="result-card">
      <header class="result-head">
        <span class="tag ${r.category}">${r.category.toUpperCase()}</span>
        <h3>${r.event}</h3>
        <span class="released">${formatReleased(r.releasedAt)}</span>
      </header>
      <ol class="placings">
        ${r.placements.map((p, i) => `
          <li>
            <span class="rank">${RANKS[i]}</span>
            <span class="team">${p.team}</span>
            <span class="pts">${r.countsForLeaderboard ? p.points + " PTS" : "NO PTS"}</span>
          </li>
        `).join("")}
      </ol>
    </article>
  `).join("");
}

renderLeaderboard();
renderResults();

/* =====================================================
   3. SCHEDULE: search and filter chips
   ===================================================== */
const searchInput = document.getElementById("search");
const chips = document.querySelectorAll(".chip");
const rows = document.querySelectorAll(".schedule-table tbody tr");
const days = document.querySelectorAll(".day");

let activeCategory = null;

function filterRows() {
  const text = searchInput ? searchInput.value.trim().toLowerCase() : "";

  rows.forEach(row => {
    const matchesText = row.textContent.toLowerCase().includes(text);
    const matchesCategory =
      activeCategory === null || row.dataset.category === activeCategory;

    row.style.display = matchesText && matchesCategory ? "" : "none";
  });

  // Hide a whole day if none of its rows are visible
  days.forEach(day => {
    const dayRows = Array.from(day.querySelectorAll("tbody tr"));
    const hasVisibleRow = dayRows.some(row => row.style.display !== "none");
    day.style.display = hasVisibleRow ? "" : "none";
  });
}

if (searchInput) searchInput.addEventListener("input", filterRows);

chips.forEach(chip => {
  chip.addEventListener("click", () => {
    const category = chip.dataset.category;

    // Clicking the active chip again turns the filter off
    activeCategory = activeCategory === category ? null : category;

    chips.forEach(c =>
      c.classList.toggle("active", c.dataset.category === activeCategory)
    );

    filterRows();
  });
});

/* =====================================================
   4. SCHEDULE: arrows and dashes
   ===================================================== */
const dots = document.querySelectorAll(".dot");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

let currentDay = 0;

function setActiveDot(index) {
  currentDay = index;
  dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
}

function goToDay(index) {
  if (days.length === 0) return;

  const target = Math.max(0, Math.min(index, days.length - 1));
  days[target].scrollIntoView({ behavior: "smooth", block: "start" });
  setActiveDot(target);
}

if (prevBtn) prevBtn.addEventListener("click", () => goToDay(currentDay - 1));
if (nextBtn) nextBtn.addEventListener("click", () => goToDay(currentDay + 1));

dots.forEach((dot, i) => {
  dot.addEventListener("click", () => goToDay(i));
});

// Highlight the dash of whichever day is in the middle of the screen
const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setActiveDot(Array.from(days).indexOf(entry.target));
      }
    });
  },
  { rootMargin: "-40% 0px -50% 0px" }
);

days.forEach(day => observer.observe(day));

/* =====================================================
   5. THEME AND TV MODE
   ===================================================== */
const themeBtn = document.getElementById("theme-btn");
const tvBtn = document.getElementById("tv-btn");

function saveSetting(key, value) {
  try { localStorage.setItem(key, value); } catch (e) {}
}

function readSetting(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

/* ---------- Light / dark theme ---------- */
function applyTheme(isLight) {
  document.body.classList.toggle("light", isLight);
  if (themeBtn) themeBtn.textContent = isLight ? "Dark Theme" : "Light Theme";
  saveSetting("theme", isLight ? "light" : "dark");
}

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    applyTheme(!document.body.classList.contains("light"));
  });
}

applyTheme(readSetting("theme") === "light");

/* ---------- TV mode ---------- */
function setTvMode(on) {
  document.body.classList.toggle("tv-mode", on);
  if (tvBtn) tvBtn.textContent = on ? "Exit TV Mode" : "TV Mode";
}

if (tvBtn) {
  tvBtn.addEventListener("click", () => {
    const turningOn = !document.body.classList.contains("tv-mode");
    setTvMode(turningOn);

    if (turningOn && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (!turningOn && document.fullscreenElement) {
      document.exitFullscreen();
    }
  });
}

// Pressing Esc leaves fullscreen, so leave TV mode too
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) setTvMode(false);
});