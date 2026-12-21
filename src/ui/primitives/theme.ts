export type Scheme = "system" | "light" | "dark";

const storageKey = "theme-scheme";
const buttons = "[data-theme-scheme]";
const themeColor = { light: "#f4f3ef", dark: "#1f2023" } as const;

const isScheme = (value: unknown): value is Scheme =>
  value === "system" || value === "light" || value === "dark";

export function readScheme(): Scheme {
  try {
    const saved = localStorage.getItem(storageKey);
    if (isScheme(saved)) return saved;
  } catch {}
  return "system";
}

export function applyScheme(scheme: Scheme): void {
  const root = document.documentElement;
  const dark =
    scheme === "dark" ||
    (scheme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", dark);
  root.dataset.themeScheme = scheme;
  document.querySelectorAll<HTMLElement>(buttons).forEach((button) => {
    button.setAttribute(
      button.getAttribute("role") === "menuitemradio"
        ? "aria-checked"
        : "aria-pressed",
      String(button.dataset.themeScheme === scheme),
    );
  });
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      meta.dataset.original ??= meta.content;
      meta.content =
        scheme === "system" ? meta.dataset.original : themeColor[scheme];
    });
}

export function setScheme(scheme: Scheme): void {
  try {
    localStorage.setItem(storageKey, scheme);
  } catch {}
  applyScheme(scheme);
}

let started = false;

export function initThemeSync(): void {
  if (started) return;
  started = true;
  document.addEventListener("click", (event) => {
    const value = (event.target as Element | null)?.closest<HTMLElement>(
      buttons,
    )?.dataset.themeScheme;
    if (isScheme(value)) setScheme(value);
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () =>
    applyScheme(readScheme()),
  );
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) applyScheme(readScheme());
  });
  applyScheme(readScheme());
}
