import { createRoving } from "./roving";

const ITEMS = '[role^="menuitem"]';

let started = false;

export function initMenus(): void {
  if (started) return;
  started = true;
  const roving = (menu: HTMLElement) =>
    createRoving({
      container: () => menu,
      selector: ITEMS,
      orientation: () => "vertical",
    });
  document.addEventListener(
    "toggle",
    (event) => {
      const menu = event.target;
      if (
        !(menu instanceof HTMLElement) ||
        menu.getAttribute("role") !== "menu" ||
        (event as ToggleEvent).newState !== "open"
      )
        return;
      const items = roving(menu);
      items.sync();
      menu.querySelector<HTMLElement>(`${ITEMS}[tabindex="0"]`)?.focus();
    },
    true,
  );
  document.addEventListener("keydown", (event) => {
    const menu = (event.target as Element | null)?.closest<HTMLElement>(
      '[role="menu"]',
    );
    if (menu) roving(menu).onKeyDown(event);
  });
}
