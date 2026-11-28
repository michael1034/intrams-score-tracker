
const teams = [
  { name: "Black Manta Rays", points: 110, color: "#4b32b8" },
  { name: "Yellow Tamaraws",  points: 113, color: "#8a6a00" },
  { name: "Red Lions",        points: 130, color: "#b3161b" },
  { name: "Orange Foxes",     points: 111, color: "#b84d12" },
  { name: "White Wolves",     points: 104, color: "#1272a3" },
];

function renderChart() {
  const chart = document.getElementById("chart");
  const max = Math.max(...teams.map(t => t.points), 1);

  chart.innerHTML = teams.map(t => `
    <div class="bar" style="height:${(t.points / max) * 100}%; background:${t.color}">
      ${t.points.toFixed(1)}
      <span>${t.name}</span>
    </div>
  `).join("");
}

function renderLead() {
  // copy first so the chart order stays the same
  const [first, second] = [...teams].sort((a, b) => b.points - a.points);
  const gap = (first.points - second.points).toFixed(1);
  document.getElementById("lead-text").textContent =
    gap === "0.0"
      ? `${first.name} and ${second.name} are tied.`
      : `${first.name} leads ${second.name} by ${gap} points.`;
}

const themeBtn = document.getElementById("theme-btn");
themeBtn.addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  themeBtn.textContent = dark ? "Light Theme" : "Dark Theme";
});

// TV mode: press Esc to exit
document.getElementById("tv-btn").addEventListener("click", () => {
  document.body.classList.add("tv");
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") document.body.classList.remove("tv");
});

renderChart();
renderLead();

const schedule = [
  { day: "DAY 0 - December 12, 2026 (Saturday)", events: [
    ["7:30 AM to 5:30 PM", "Pickleball (Alumni)", "CA1", ""],
    ["1:00 PM to 3:00 PM", "Debate Seminar", "RL Workshop Room", "acads"],
  ]},
  { day: "DAY 0.5 - December 13, 2026 (Sunday)", events: [
    ["3:00 AM to 11:30 AM", "Marist Move: Fun Run for a Cause", "Field", ""],
    ["8:00 AM to 3:00 PM", "Basketball M&W", "CA1", "sports"],
    ["8:00 AM to 3:00 PM", "Pickleball (Department & Faculty)", "CA1", "sports"],
    ["8:00 AM to 1:00 PM", "Softball M&W", "Field", "sports"],
    ["3:00 PM", "Alotanay", "Field", "sports"],
  ]},
];

let page = 0;
let category = "";
const perPage = 1;
const search = document.getElementById("search");
const prev = document.getElementById("prev");
const next = document.getElementById("next");

function renderSchedule() {
  const word = search.value.toLowerCase();
  const found = schedule
    .map(d => ({
      day: d.day,
      events: d.events.filter(([time, name, venue, cat]) =>
        name.toLowerCase().includes(word) && (!category || cat === category)),
    }))
    .filter(d => d.events.length > 0);

  const shown = found.slice(page * perPage, (page + 1) * perPage);

  document.getElementById("days").innerHTML = shown.map(d => `
    <table>
      <caption>${d.day}</caption>
      <tr><th>TIME</th><th>EVENT</th><th>VENUE</th></tr>
      ${d.events.map(([time, name, venue, cat]) => `
        <tr><td>${time}</td><td class="${cat}">${name}</td><td>${venue}</td></tr>
      `).join("")}
    </table>
  `).join("") || "<p>No events found.</p>";

  prev.disabled = page === 0;
  next.disabled = (page + 1) * perPage >= found.length;
}

search.addEventListener("input", () => { page = 0; renderSchedule(); });
prev.addEventListener("click", () => { page--; renderSchedule(); });
next.addEventListener("click", () => { page++; renderSchedule(); });

document.querySelectorAll(".filter").forEach(btn => {
  btn.addEventListener("click", () => {
    category = category === btn.dataset.cat ? "" : btn.dataset.cat;
    document.querySelectorAll(".filter").forEach(b =>
      b.classList.toggle("active", b.dataset.cat === category));
    page = 0;
    renderSchedule();
  });
});

renderSchedule();