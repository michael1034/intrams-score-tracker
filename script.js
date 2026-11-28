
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