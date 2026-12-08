// Light/dark toggle. The choice is saved under the localStorage key "theme"; an inline script
// in base.html reads it and sets `data-theme` before render to avoid a flash.
const TOGGLE_TO = {
  light: { icon: "🌙", label: "Přepnout na tmavý režim" },
  dark: { icon: "☀️", label: "Přepnout na světlý režim" },
};

const darkQuery = matchMedia("(prefers-color-scheme: dark)");

const currentTheme = () =>
  document.documentElement.dataset.theme ?? (darkQuery.matches ? "dark" : "light");

document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("[data-theme-toggle]");
  if (!button) return;

  const render = () => {
    const { icon, label } = TOGGLE_TO[currentTheme()];
    button.textContent = icon;
    button.setAttribute("aria-label", label);
    button.title = label;
  };

  button.addEventListener("click", () => {
    const theme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {}
    render();
  });

  darkQuery.addEventListener("change", render);
  render();
  button.hidden = false;
});
