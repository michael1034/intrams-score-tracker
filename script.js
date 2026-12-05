/* =====================================================
   Landing page: standings, latest results, TV mode
   ===================================================== */
const MANILA = "Asia/Manila";

function fmtTime(d) {
  return new Date(d).toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit", timeZone: MANILA
  });
}

function dayKey(d) {
  return new Date(d).toLocaleDateString("en-CA", { timeZone: MANILA });
}

function fmtReleased(iso) {
  if (dayKey(iso) === dayKey(Date.now())) return "Released " + fmtTime(iso);
  const date = new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", timeZone: MANILA
  });
  return "Released " + date + ", " + fmtTime(iso);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

/* ---------- Standings ---------- */
function computeStandings() {
  const map = {};
  teams.forEach(t => {
    map[t.code] = { team: t, points: 0, gold: 0, silver: 0, bronze: 0 };
  });

  results.filter(r => r.countsForLeaderboard).forEach(r => {
    r.placements.forEach((p, i) => {
      const row = map[p.team];
      if (!row) return;
      row.points += p.points;
      if (i === 0) row.gold++;
      else if (i === 1) row.silver++;
      else if (i === 2) row.bronze++;
    });
  });

  return Object.values(map).sort((a, b) =>
    b.points - a.points || b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze
  );
}

// Picks a tidy axis: 4 equal steps that reach at least the top score.
function niceAxis(value) {
  if (value <= 0) return { step: 25, max: 100 };
  const raw = value / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw);
  return { step, max: step * 4 };
}

function renderRankings() {
  const list = document.getElementById("rank-list");
  const axisEl = document.getElementById("axis");
  const note = document.getElementById("hidden-note");
  if (!list) return;

  const standings = computeStandings();
  const top = Math.max(...standings.map(s => s.points));
  const { step, max } = niceAxis(top);
  const hidden = SITE.standingsHidden;

  axisEl.innerHTML = [0, 1, 2, 3, 4]
    .map(i => `<span style="left:${i * 25}%">${step * i}</span>`)
    .join("");

  list.innerHTML = standings.map((s, i) => `
    <li class="rank-row" aria-label="${i + 1}. ${hidden ? "Hidden team" : escapeHtml(s.team.name)}, ${s.points} points">
      <span class="rank-num">${i + 1}</span>
      <div class="bar-track">
        <div class="bar" data-width="${Math.max((s.points / max) * 100, 4)}">
          <strong>${hidden ? "Mystery Team" : escapeHtml(s.team.name)}</strong>
          <span>Gold ${s.gold}, Silver ${s.silver}, Bronze ${s.bronze}</span>
        </div>
      </div>
    </li>
  `).join("");

  note.hidden = !hidden;

  // grow the bars after the first paint so the transition plays
  requestAnimationFrame(() => {
    list.querySelectorAll(".bar").forEach(b => { b.style.width = b.dataset.width + "%"; });
  });
}

function renderMeta() {
  const counted = results.filter(r => r.countsForLeaderboard).length;
  const newest = [...results].sort((a, b) => new Date(b.releasedAt) - new Date(a.releasedAt))[0];

  document.querySelectorAll(".js-count").forEach(el => {
    el.textContent = counted + (counted === 1 ? " event" : " events");
  });
  if (newest) {
    document.querySelectorAll(".js-updated").forEach(el => { el.textContent = fmtTime(newest.releasedAt); });
  }
}

/* "Checked just now" -> "Checked 2 min ago" */
const loadedAt = Date.now();
function tickChecked() {
  const secs = Math.floor((Date.now() - loadedAt) / 1000);
  const text = secs < 30 ? "just now" : Math.max(1, Math.floor(secs / 60)) + " min ago";
  document.querySelectorAll(".js-checked").forEach(el => { el.textContent = "Checked " + text + "."; });
}
setInterval(tickChecked, 15000);

/* ---------- Latest results ---------- */
function renderResults() {
  const grid = document.getElementById("results-grid");
  if (!grid) return;

  const newestFirst = [...results].sort((a, b) => new Date(b.releasedAt) - new Date(a.releasedAt));

  grid.innerHTML = newestFirst.map(r => {
    const byTeam = {};
    r.placements.forEach(p => { byTeam[p.team] = p.points; });
    const topPts = Math.max(...r.placements.map(p => p.points), 1);

    const bars = teams.map(t => {
      const pts = byTeam[t.code] ?? 0;
      const h = 6 + (pts / topPts) * 84;
      return `
        <div class="mini-col" title="${escapeHtml(t.code)}: ${pts} pts">
          <span class="mini-label">${escapeHtml(t.code)}</span>
          <div class="mini-bar" style="height:${h}px"></div>
        </div>`;
    }).join("");

    return `
      <article class="result-card">
        <h3>${escapeHtml(r.event)}</h3>
        <p class="result-meta">${CATEGORY_LABELS[r.category] ?? r.category}. ${fmtReleased(r.releasedAt)}${r.countsForLeaderboard ? "" : " (no points)"}</p>
        <div class="mini-chart">${bars}</div>
      </article>`;
  }).join("");
}

/* ---------- TV mode (?tv=1) ---------- */
const tvBtn = document.getElementById("tv-btn");
const tvLabel = document.getElementById("tv-label");

function applyTv(on) {
  document.body.classList.toggle("tv", on);
  if (tvLabel) tvLabel.textContent = on ? "Exit TV" : "TV Mode";
}

function setTv(on) {
  applyTv(on);
  try {
    const url = new URL(location.href);
    if (on) url.searchParams.set("tv", "1");
    else url.searchParams.delete("tv");
    history.replaceState(null, "", url);
  } catch (e) {}

  if (on && document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else if (!on && document.fullscreenElement) {
    document.exitFullscreen();
  }
}

applyTv(new URLSearchParams(location.search).get("tv") === "1");
if (tvBtn) tvBtn.addEventListener("click", () => setTv(!document.body.classList.contains("tv")));

/* ---------- Go ---------- */
renderMeta();
renderRankings();
renderResults();