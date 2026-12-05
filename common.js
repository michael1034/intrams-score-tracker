/* Shared by every page: light/dark theme switch */
(function () {
  const root = document.documentElement;
  const btn = document.getElementById("theme-btn");
  const label = document.getElementById("theme-label");

  function apply(theme) {
    if (theme === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    if (label) label.textContent = theme === "light" ? "Dark Theme" : "Light Theme";
  }

  let saved = null;
  try { saved = localStorage.getItem("sems-theme"); } catch (e) {}
  apply(saved === "light" ? "light" : "dark");

  if (btn) {
    btn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(next);
      try { localStorage.setItem("sems-theme", next); } catch (e) {}
    });
  }
})();