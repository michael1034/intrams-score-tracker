/* =====================================================
   Schedule page: day pills, calendar, filters, status
   ===================================================== */
const MANILA = "Asia/Manila";
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
                "August", "September", "October", "November", "December"];
const CAT_LABEL = {
  acads: "Academic", sports: "Sports", socio: "Socio Cultural",
  hiyas: "Hiyas", partner: "Partner Clubs"
};
const STATUS_LABEL = { done: "Done", live: "Live Now", next: "Up next", upcoming: "Upcoming" };
const PIN = '<svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true"><path d="M5.5 0C2.7 0 .5 2.2.5 5c0 3.6 5 8 5 8s5-4.4 5-8c0-2.8-2.2-5-5-5zm0 7a2 2 0 110-4 2 2 0 010 4z" fill="currentColor"/></svg>';

const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, "0");

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

/* ---------- Date helpers (dates are plain "YYYY-MM-DD" strings) ---------- */
function toDate(iso) { return new Date(iso + "T12:00:00Z"); }
function toIso(d) { return d.toISOString().slice(0, 10); }
function addDays(iso, n) { const d = toDate(iso); d.setUTCDate(d.getUTCDate() + n); return toIso(d); }
function weekStart(iso) { return addDays(iso, -toDate(iso).getUTCDay()); }
function fmtLong(iso) { const d = toDate(iso); return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`; }
function fmtShort(iso) { const d = toDate(iso); return `${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCDate()}, ${d.getUTCFullYear()}`; }
function fmtMD(iso) { const d = toDate(iso); return `${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCDate()}`; }

function shiftMonth(ym, n) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1);
}

function manilaToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: MANILA });
}
function manilaMinutes() {
  const [h, m] = new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: MANILA
  }).split(":").map(Number);
  return h * 60 + m;
}
function toMin(hm) { const [h, m] = hm.split(":").map(Number); return h * 60 + m; }

/* ---------- Status: Done / Live Now / Upcoming / Up next ---------- */
function statusOf(date, row) {
  const today = manilaToday();
  if (date > today) return "upcoming";
  if (date < today) return "done";
  const now = manilaMinutes();
  const start = toMin(row.start);
  const end = row.end ? toMin(row.end) : start + 120;   // no end time: assume 2 hours
  if (now < start) return "upcoming";
  return now < end ? "live" : "done";
}

function findNextRow() {
  const upcoming = [];
  schedule.forEach(d => d.rows.forEach(r => {
    if (statusOf(d.date, r) === "upcoming") upcoming.push({ key: d.date + r.start, row: r });
  }));
  upcoming.sort((a, b) => a.key.localeCompare(b.key));
  return upcoming.length ? upcoming[0].row : null;
}

/* ---------- State ---------- */
const dayMap = {};
schedule.forEach(d => { dayMap[d.date] = d; });

let selected = (function () {
  const today = manilaToday();
  const hit = schedule.find(d => d.date >= today);
  return hit ? hit.date : (schedule.length ? schedule[schedule.length - 1].date : today);
})();
let monthOpen = false;
let viewMonth = selected.slice(0, 7);
let category = "all";
const teamFilter = new Set();

/* ---------- Day pills + header ---------- */
function renderPills() {
  $("day-pills").innerHTML = schedule.map(d => `
    <button class="day-pill" role="tab" type="button" data-date="${d.date}" aria-selected="${d.date === selected}">
      <span>${esc(d.tab)}</span><span class="pill-date">, ${fmtMD(d.date)}</span>
    </button>`).join("");
}

function renderHead() {
  $("day-weekday").textContent = WEEKDAYS[toDate(selected).getUTCDay()];
  $("day-date").textContent = fmtLong(selected);
}

/* ---------- Event rows ---------- */
function teamSide(code) {
  const t = teams.find(x => x.code === code);
  return `
    <div class="team-side">
      <span class="side-code">${esc(code)}</span>
      <span class="logo-dot"><img src="images/teams/${esc(code.toLowerCase())}.webp" alt="" onerror="this.remove()"></span>
      <span class="side-name">${esc(t ? t.name : code)}</span>
    </div>`;
}

function matchup(list) {
  if (!list || list.length < 2) return "";
  return teamSide(list[0]) + '<span class="vs">VS</span>' + teamSide(list[1]);
}

function renderEvents() {
  const nextRow = findNextRow();
  const day = dayMap[selected];
  let rows = day ? day.rows.slice().sort((a, b) => a.start.localeCompare(b.start)) : [];
  const hadRows = rows.length > 0;

  rows = rows.filter(r =>
    (category === "all" || r.category === category) &&
    (teamFilter.size === 0 || (r.teams || []).some(c => teamFilter.has(c)))
  );

  if (!rows.length) {
    $("event-list").innerHTML = `<p class="empty">${hadRows ? "No events match these filters." : "No events scheduled for this day."}</p>`;
    return;
  }

  $("event-list").innerHTML = rows.map(r => {
    const st = r === nextRow ? "next" : statusOf(selected, r);
    return `
      <article class="event-row">
        <div class="ev-time"><strong>${esc(r.start)}</strong>${r.end ? `<span>to ${esc(r.end)}</span>` : ""}</div>
        <div class="ev-main">
          <h3>${esc(r.event)}${r.round ? ` <small>${esc(r.round)}</small>` : ""}</h3>
          <p>${esc(CAT_LABEL[r.category] || "")}</p>
        </div>
        <div class="ev-teams">${matchup(r.teams)}</div>
        <div class="ev-venue">${PIN}<span>${esc(r.venue)}</span></div>
        <div class="ev-status"><span class="status ${st}">${STATUS_LABEL[st]}</span></div>
      </article>`;
  }).join("");
}

/* ---------- Calendar (week strip / month view) ---------- */
function dayBtn(iso) {
  const cls = ["cal-day"];
  if (dayMap[iso]) cls.push("has");
  if (iso === selected) cls.push("sel");
  if (iso === manilaToday()) cls.push("today");
  if (monthOpen && iso.slice(0, 7) !== viewMonth) cls.push("out");
  return `<button type="button" class="${cls.join(" ")}" data-date="${iso}" aria-label="${fmtLong(iso)}">${toDate(iso).getUTCDate()}</button>`;
}

function renderCal() {
  const ws = weekStart(selected);
  $("range-text").textContent = `${fmtShort(ws)} - ${fmtShort(addDays(ws, 6))}`;
  $("cal-toggle").setAttribute("aria-expanded", monthOpen);

  const head = '<div class="cal-head">' +
    ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map(d => `<span>${d}</span>`).join("") + "</div>";

  if (!monthOpen) {
    let cells = "";
    for (let i = 0; i < 7; i++) cells += dayBtn(addDays(ws, i));
    $("cal-body").innerHTML = head + `<div class="cal-grid">${cells}</div>`;
    return;
  }

  const [y, m] = viewMonth.split("-").map(Number);
  const lastIso = `${viewMonth}-${pad(new Date(Date.UTC(y, m, 0)).getUTCDate())}`;
  let cur = weekStart(`${viewMonth}-01`);
  const end = weekStart(lastIso);
  let cells = "";
  while (cur <= end) {
    for (let i = 0; i < 7; i++) cells += dayBtn(addDays(cur, i));
    cur = addDays(cur, 7);
  }

  $("cal-body").innerHTML = `
    <div class="cal-month">
      <button type="button" data-nav="-1" aria-label="Previous month">&lsaquo;</button>
      <span>${MONTHS[m - 1]} ${y}</span>
      <button type="button" data-nav="1" aria-label="Next month">&rsaquo;</button>
    </div>` + head + `<div class="cal-grid">${cells}</div>`;
}

function renderAll() {
  renderPills();
  renderHead();
  renderEvents();
  renderCal();
}

function pickDate(iso) {
  selected = iso;
  viewMonth = iso.slice(0, 7);
  renderAll();
}

/* ---------- Events ---------- */
$("day-pills").addEventListener("click", e => {
  const b = e.target.closest(".day-pill");
  if (b) pickDate(b.dataset.date);
});

$("cal-toggle").addEventListener("click", () => {
  monthOpen = !monthOpen;
  viewMonth = selected.slice(0, 7);
  renderCal();
});

$("cal-body").addEventListener("click", e => {
  const nav = e.target.closest("[data-nav]");
  if (nav) {
    viewMonth = shiftMonth(viewMonth, Number(nav.dataset.nav));
    renderCal();
    return;
  }
  const day = e.target.closest(".cal-day");
  if (day) pickDate(day.dataset.date);
});

$("today-btn").addEventListener("click", () => pickDate(manilaToday()));

$("team-filters").innerHTML = teams.map(t => `
  <label><input type="checkbox" value="${esc(t.code)}"> ${esc(t.code)} ${esc(t.name)}</label>
`).join("");

$("team-filters").addEventListener("change", e => {
  if (e.target.type !== "checkbox") return;
  if (e.target.checked) teamFilter.add(e.target.value); else teamFilter.delete(e.target.value);
  renderEvents();
});

document.querySelectorAll('input[name="category"]').forEach(r => {
  r.addEventListener("change", () => {
    if (r.checked) { category = r.value; renderEvents(); }
  });
});

/* "Updated 15:38 Manila time" = newest released result */
(function () {
  const newest = [...results].sort((a, b) => new Date(b.releasedAt) - new Date(a.releasedAt))[0];
  if (!newest) return;
  const time = new Date(newest.releasedAt).toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit", timeZone: MANILA
  });
  document.querySelectorAll(".js-updated").forEach(el => { el.textContent = time; });
})();

setInterval(renderEvents, 60000);   // keeps Live / Done fresh
renderAll();