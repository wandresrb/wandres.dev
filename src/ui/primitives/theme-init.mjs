export const THEME_INIT = `let pref = null;
try {
  pref = localStorage.getItem("theme-scheme");
} catch {}
document.documentElement.classList.toggle(
  "dark",
  pref === "dark" ||
    (pref !== "light" && matchMedia("(prefers-color-scheme: dark)").matches),
);`;
