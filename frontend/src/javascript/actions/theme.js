const themeKey = "themeGlobal";
let themeListenerInstalled = false;

function syncThemeControl() {
  const root = document.querySelector("[data-theme]");
  const icon = document.querySelector("#theme-icon");
  if (!root) return;

  const storedTheme = localStorage.getItem(themeKey);
  if (storedTheme === "light" || storedTheme === "dark") {
    root.dataset.theme = storedTheme;
  } else {
    localStorage.setItem(themeKey, root.dataset.theme);
  }

  if (icon) {
    icon.classList.toggle("bi-moon-stars", root.dataset.theme === "light");
    icon.classList.toggle("bi-brightness-high", root.dataset.theme === "dark");
  }
}

export function initTheme() {
  if (!themeListenerInstalled) {
    document.addEventListener("click", (event) => {
      if (!event.target.closest("#theme-toggle")) return;

      const root = document.querySelector("[data-theme]");
      if (!root) return;

      root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
      localStorage.setItem(themeKey, root.dataset.theme);
      syncThemeControl();
    });
    themeListenerInstalled = true;
  }

  syncThemeControl();
}
