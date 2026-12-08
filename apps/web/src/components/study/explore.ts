import { matches } from "@lib/study/explore";
import { numeroAlAzar } from "@lib/azar";

type Color = "categoria" | "marca" | "azar";
type View = "grilla" | "lista";

const state = {
  query: "",
  area: "todas",
  searching: false,
  filtering: false,
  color: "categoria" as Color,
  view: "grilla" as View,
  per: 12,
  page: 0,
};

const HUES = [245, 150, 38, 330, 200, 22, 285, 115];
for (let i = HUES.length - 1; i > 0; i--) {
  const k = numeroAlAzar(i + 1);
  [HUES[i], HUES[k]] = [HUES[k] ?? 0, HUES[i] ?? 0];
}
const hues = new Map<string, number>();
const hueOf = (route: string) => {
  if (!hues.has(route)) hues.set(route, HUES[hues.size % HUES.length] ?? 245);
  return hues.get(route) ?? 245;
};

const section = (el: Element | null) =>
  el?.closest<HTMLElement>("[data-explore]") ?? null;

function paint(item: HTMLElement) {
  if (state.color === "categoria") {
    item.style.removeProperty("--tone");
    item.style.removeProperty("--ink");
    return;
  }
  const tone =
    state.color === "marca"
      ? (item.dataset.brand ?? "")
      : `oklch(0.62 0.08 ${hueOf(item.dataset.route ?? "")})`;
  const ink = state.color === "marca" ? (item.dataset.brandInk ?? tone) : tone;
  item.style.setProperty("--tone", tone);
  item.style.setProperty("--ink", ink);
}

function render(root: HTMLElement) {
  root.dataset.color = state.color;
  root.dataset.view = state.view;

  const box = root.querySelector<HTMLElement>("[data-search-box]");
  const toggle = root.querySelector<HTMLElement>("[data-search-toggle]");
  const input = root.querySelector<HTMLInputElement>("[data-search-input]");
  box?.toggleAttribute("data-open", state.searching);
  toggle?.setAttribute("aria-expanded", String(state.searching));
  toggle?.setAttribute(
    "aria-label",
    state.searching ? "Cerrar la búsqueda" : "Buscar una ruta",
  );
  if (input) {
    input.tabIndex = state.searching ? 0 : -1;
    if (input.value !== state.query) input.value = state.query;
  }

  const filter = root.querySelector<HTMLElement>("[data-filter-toggle]");
  const group = root.querySelector<HTMLElement>("[data-areas]");
  if (group) group.hidden = !state.filtering;
  let areaName = "";
  for (const chip of root.querySelectorAll<HTMLElement>(
    "[data-areas] [data-area]",
  )) {
    const on = chip.dataset.area === state.area;
    chip.setAttribute("aria-pressed", String(on));
    if (on && state.area !== "todas") areaName = chip.textContent?.trim() ?? "";
  }
  filter?.setAttribute("aria-pressed", String(state.filtering));
  filter?.toggleAttribute("data-active", areaName !== "");
  filter?.setAttribute(
    "aria-label",
    areaName ? `Filtrar por área, elegida: ${areaName}` : "Filtrar por área",
  );

  for (const item of root.querySelectorAll<HTMLElement>("[data-color-pick]"))
    item.setAttribute(
      "aria-checked",
      String(item.dataset.colorPick === state.color),
    );
  const view = root.querySelector<HTMLElement>("[data-view-toggle]");
  view?.setAttribute(
    "aria-label",
    state.view === "lista" ? "Ver como cuadrícula" : "Ver como lista",
  );
  const grid = root.querySelector<HTMLElement>("[data-grid]");
  const list = root.querySelector<HTMLElement>("[data-list]");
  if (grid) grid.hidden = state.view !== "grilla";
  if (list) list.hidden = state.view !== "lista";

  const ids = [
    ...root.querySelectorAll<HTMLElement>("[data-grid] [data-route-card]"),
  ]
    .filter((card) =>
      matches(
        { search: card.dataset.search ?? "", area: card.dataset.area ?? "" },
        state.query,
        state.area,
      ),
    )
    .map((card) => card.dataset.route ?? "");
  const per = state.per || Math.max(ids.length, 1);
  const pages = Math.max(1, Math.ceil(ids.length / per));
  state.page = Math.min(state.page, pages - 1);
  const shown = new Set(ids.slice(state.page * per, state.page * per + per));
  for (const item of root.querySelectorAll<HTMLElement>("[data-route-card]")) {
    item.hidden = !shown.has(item.dataset.route ?? "");
    paint(item);
  }

  const empty = root.querySelector<HTMLElement>("[data-explore-empty]");
  if (empty) empty.hidden = ids.length > 0;
  const text = root.querySelector("[data-explore-empty-text]");
  if (text)
    text.textContent = state.query.trim()
      ? `No hay rutas que coincidan con «${state.query.trim()}».`
      : "No hay rutas en esta área.";
  const status = root.querySelector("[data-explore-status]");
  if (status)
    status.textContent = `${ids.length} ${ids.length === 1 ? "ruta" : "rutas"}`;

  const pager = root.querySelector<HTMLElement>("[data-pager]");
  if (pager) pager.hidden = ids.length <= 12;
  for (const button of root.querySelectorAll<HTMLElement>("[data-per]"))
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.per === (state.per ? String(state.per) : "todas")),
    );
  const nav = root.querySelector<HTMLElement>("[data-pages]");
  if (nav) nav.hidden = pages <= 1;
  const numbers = root.querySelector<HTMLElement>("[data-page-numbers]");
  if (numbers) {
    numbers.replaceChildren(
      ...Array.from({ length: pages }, (_, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.page = String(i);
        button.textContent = String(i + 1);
        button.setAttribute("aria-label", `Página ${i + 1}`);
        button.setAttribute(
          "aria-current",
          i === state.page ? "page" : "false",
        );
        return button;
      }),
    );
  }
  const prev = root.querySelector<HTMLButtonElement>("[data-page-prev]");
  const next = root.querySelector<HTMLButtonElement>("[data-page-next]");
  if (prev) prev.disabled = state.page === 0;
  if (next) next.disabled = state.page >= pages - 1;
}

let liquidTimer: ReturnType<typeof setTimeout> | undefined;
let started = false;

export function initExplore(): void {
  if (started) return;
  started = true;

  document.addEventListener("click", (event) => {
    const target = event.target as Element;
    const root = section(target);
    if (!root) return;

    if (target.closest("[data-search-toggle]")) {
      state.searching = !state.searching;
      if (!state.searching) state.query = "";
      state.page = 0;
      const box = root.querySelector<HTMLElement>("[data-search-box]");
      box?.setAttribute("data-liquido", "");
      clearTimeout(liquidTimer);
      liquidTimer = setTimeout(() => box?.removeAttribute("data-liquido"), 650);
      render(root);
      if (state.searching)
        root.querySelector<HTMLInputElement>("[data-search-input]")?.focus();
      return;
    }
    if (target.closest("[data-filter-toggle]")) {
      state.filtering = !state.filtering;
      render(root);
      return;
    }
    const chip = target.closest<HTMLElement>("[data-areas] [data-area]");
    if (chip) {
      state.area = chip.dataset.area ?? "todas";
      state.page = 0;
      render(root);
      return;
    }
    const pick = target.closest<HTMLElement>("[data-color-pick]");
    if (pick) {
      state.color = (pick.dataset.colorPick ?? "categoria") as Color;
      render(root);
      return;
    }
    if (target.closest("[data-view-toggle]")) {
      state.view = state.view === "lista" ? "grilla" : "lista";
      render(root);
      return;
    }
    const per = target.closest<HTMLElement>("[data-per]");
    if (per) {
      state.per = per.dataset.per === "todas" ? 0 : Number(per.dataset.per);
      state.page = 0;
      render(root);
      return;
    }
    const page = target.closest<HTMLElement>("[data-page]");
    if (page) {
      state.page = Number(page.dataset.page);
      render(root);
      return;
    }
    if (target.closest("[data-page-prev]")) {
      state.page = Math.max(0, state.page - 1);
      render(root);
      return;
    }
    if (target.closest("[data-page-next]")) {
      state.page += 1;
      render(root);
    }
  });

  document.addEventListener("input", (event) => {
    const input = event.target as Element;
    if (!input.matches("[data-search-input]")) return;
    state.query = (input as HTMLInputElement).value;
    state.page = 0;
    const root = section(input);
    if (root) render(root);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const input = event.target as Element;
    if (!input.matches?.("[data-search-input]")) return;
    const root = section(input);
    if (!root) return;
    state.searching = false;
    state.query = "";
    render(root);
    root.querySelector<HTMLElement>("[data-search-toggle]")?.focus();
  });

  const sync = () => {
    const root = document.querySelector<HTMLElement>("[data-explore]");
    if (root && !root.hasAttribute("data-explore-ready")) {
      root.setAttribute("data-explore-ready", "");
      render(root);
    }
  };
  sync();
  new MutationObserver(sync).observe(document.body, {
    childList: true,
    subtree: true,
  });
}
