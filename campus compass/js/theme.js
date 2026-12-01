/**
 * Campus Compass — Day/Night Theme Toggle
 * ---------------------------------------
 * Saves the user's preferred theme ("night" or "day") in localStorage
 * and updates the <html data-theme="..."> attribute and button label.
 */

(function initThemeToggle() {
  const STORAGE_KEY = "campusCompassTheme";
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");

  // Apply saved theme or default to dark navy ("night")
  const savedTheme = localStorage.getItem(STORAGE_KEY) || "night";
  applyTheme(savedTheme);

  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "day" ? "day" : "night";
    const next = current === "day" ? "night" : "day";
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  });

  function applyTheme(theme) {
    if (theme === "day") {
      root.setAttribute("data-theme", "day");
    } else {
      root.removeAttribute("data-theme");
    }

    if (toggleBtn) {
      const isDay = theme === "day";
      toggleBtn.setAttribute("aria-pressed", String(isDay));
      toggleBtn.textContent = isDay ? "☀ Day Mode" : "☾ Night Mode";
    }
  }
})();
